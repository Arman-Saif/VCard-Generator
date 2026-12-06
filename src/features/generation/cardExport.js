function copyComputedStyles(source, target) {
  if (source.nodeType === Node.ELEMENT_NODE) {
    const computed = window.getComputedStyle(source);
    const declarations = [];

    for (let index = 0; index < computed.length; index += 1) {
      const property = computed[index];
      const value = computed.getPropertyValue(property);
      const normalizedProperty = property.toLowerCase();

      if (!value) continue;

      // Never copy background images or image URLs.
      if (
        normalizedProperty === "background-image" ||
        normalizedProperty === "background" ||
        /url\s*\(/i.test(value)
      ) {
        continue;
      }

      declarations.push(`${property}:${value}`);
    }

    target.setAttribute("style", declarations.join(";"));

    target.style.setProperty("background-image", "none", "important");
  }

  const sourceChildren = Array.from(source.childNodes || []);
  const targetChildren = Array.from(target.childNodes || []);

  sourceChildren.forEach((child, index) => {
    if (targetChildren[index]) {
      copyComputedStyles(child, targetChildren[index]);
    }
  });
}

async function waitForImages(node) {
  const images = Array.from(node.querySelectorAll("img"));

  await Promise.all(
    images.map(async (image) => {
      if (image.complete) {
        if (image.naturalWidth > 0) return;

        throw new Error("A card image could not be loaded for export.");
      }

      await new Promise((resolve, reject) => {
        image.addEventListener("load", resolve, {
          once: true,
        });

        image.addEventListener(
          "error",
          () =>
            reject(new Error("A card image could not be loaded for export.")),
          { once: true },
        );
      });

      if (typeof image.decode === "function") {
        await image.decode();
      }
    }),
  );
}

// Convert SVG Blob into a data URL.
// This avoids the blob: URL foreignObject canvas issue.
function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Unable to prepare the card for PNG export."));
        return;
      }

      resolve(reader.result);
    };

    reader.onerror = () => {
      reject(new Error("Unable to convert the card into an image."));
    };

    reader.readAsDataURL(blob);
  });
}

function createInlineCardSvg(node) {
  const rect = node.getBoundingClientRect();

  const width = Math.max(1, Math.ceil(rect.width));
  const height = Math.max(1, Math.ceil(rect.height));

  const clone = node.cloneNode(true);

  copyComputedStyles(node, clone);

  clone.setAttribute("xmlns", "http://www.w3.org/1999/xhtml");

  clone.style.setProperty("width", `${width}px`);
  clone.style.setProperty("height", `${height}px`);
  clone.style.setProperty("max-width", "none");
  clone.style.setProperty("max-height", "none");
  clone.style.setProperty("margin", "0");
  clone.style.setProperty("position", "relative");
  clone.style.setProperty("overflow", "hidden");

  // Remove all background images from the exported card.
  clone.style.setProperty("background-image", "none", "important");

  // Remove editor-only elements.
  clone
    .querySelectorAll("[data-editor-only]")
    .forEach((element) => element.remove());

  const markup = new XMLSerializer().serializeToString(clone);

  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg"',
    ` width="${width}" height="${height}"`,
    ` viewBox="0 0 ${width} ${height}">`,
    `<foreignObject x="0" y="0" width="${width}" height="${height}">`,
    markup,
    "</foreignObject>",
    "</svg>",
  ].join("");

  return {
    svg,
    width,
    height,
  };
}

export async function createCardSvg(node) {
  if (!node) {
    throw new Error("The business card preview could not be found.");
  }

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  await waitForImages(node);

  const { svg } = createInlineCardSvg(node);

  return new Blob([svg], {
    type: "image/svg+xml;charset=utf-8",
  });
}


export async function createCardPng(node, pixelRatio = 3) {
  if (!node) {
    throw new Error(
      "The business card preview could not be found."
    );
  }

  if (
    !Number.isFinite(pixelRatio) ||
    pixelRatio <= 0
  ) {
    throw new Error("Invalid PNG export resolution.");
  }

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  await waitForImages(node);

  const { svg, width, height } = createInlineCardSvg(node);

  const svgBlob = new Blob([svg], {
    type: "image/svg+xml;charset=utf-8",
  });

  const svgDataUrl = await blobToDataUrl(svgBlob);

  // Declare canvas outside try so finally can access it.
  let canvas = null;

  try {
    const image = new Image();
    image.decoding = "async";

    await new Promise((resolve, reject) => {
      image.onload = resolve;

      image.onerror = () => reject(
        new Error(
          "The card preview could not be rendered as an image."
        )
      );

      image.src = svgDataUrl;
    });

    canvas = document.createElement("canvas");

    canvas.width = Math.max(
      1,
      Math.round(width * pixelRatio)
    );

    canvas.height = Math.max(
      1,
      Math.round(height * pixelRatio)
    );

    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error(
        "Your browser could not create the PNG canvas."
      );
    }

    context.scale(pixelRatio, pixelRatio);

    context.drawImage(
      image,
      0,
      0,
      width,
      height
    );

    const pngBlob = await new Promise((resolve, reject) => {
      try {
        canvas.toBlob((blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(
              new Error("Unable to create the PNG image.")
            );
          }
        }, "image/png");
      } catch (error) {
        reject(error);
      }
    });

    return pngBlob;

  } finally {
    if (canvas) {
      canvas.width = 0;
      canvas.height = 0;
    }
  }
}

