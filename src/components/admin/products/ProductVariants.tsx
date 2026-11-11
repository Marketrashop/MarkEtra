"use client";

import { Plus, Trash2 } from "lucide-react";

import CloudinaryUploader from "@/components/shared/CloudinaryUploader";

import { getCloudinaryImageUrl } from "@/lib/cloudinary";

import {
  normalizeStorage,
  type VariantConfig,
} from "@/constants/variant-config";

import type {
  ProductVariantInput,
  ProductVariantSizeInput,
} from "@/validation/product.validation";

type ProductVariantsProps = {
  value: ProductVariantInput[];

  config: VariantConfig;

  disabled?: boolean;

  onChange: (variants: ProductVariantInput[]) => void;
};

const variantTypeOptions = [
  {
    value: "COLOR",
    label: "Color",
    description: "Use for colors such as Black, White, or Silver.",
  },
  {
    value: "STORAGE",
    label: "Storage",
    description: "Use for capacities such as 128 GB, 256 GB, or 1 TB.",
  },
  {
    value: "MATERIAL",
    label: "Material",
    description: "Use for materials such as Leather, Steel, or Cotton.",
  },
  {
    value: "PACK_SIZE",
    label: "Pack Size",
    description: "Use for quantities such as Pack of 6 or Pack of 12.",
  },
  {
    value: "STYLE",
    label: "Style",
    description: "Use for distinct styles or configurations.",
  },
  {
    value: "OTHER",
    label: "Custom Option",
    description: "Use for another product specific option.",
  },
  {
    value: "DEFAULT",
    label: "Standard Option",
    description: "Use for a simple product option.",
  },
] as const;

type VariantType = (typeof variantTypeOptions)[number]["value"];

const fieldClass = `
  h-7 w-full rounded-md border border-[var(--admin-input-border)]
  bg-[var(--admin-input-bg)] px-2 text-[10px] text-[var(--admin-input-text)]
  outline-none placeholder:text-[var(--admin-muted)]
  focus:border-[var(--admin-input-focus)]
  focus:ring-2 focus:ring-[var(--admin-input-focus)]/15
  sm:h-8 sm:text-xs
`;

const miniLabelClass = `
  mb-0.5 block text-[8px] text-[var(--admin-muted)] sm:text-[9px]
`;

function getVariantTypeOption(type: VariantType) {
  return (
    variantTypeOptions.find((option) => option.value === type) ??
    variantTypeOptions[variantTypeOptions.length - 1]
  );
}

function createEmptySize(size = ""): ProductVariantSizeInput {
  return {
    size,
    sku: "",
    price: null,
    stock: 0,
    reservedStock: 0,
    incomingStock: 0,
    allowPreorder: false,
  };
}

function createInitialSizes(config: VariantConfig, type: VariantType) {
  if (
    type === "COLOR" &&
    (config.mode === "apparel" || config.mode === "footwear")
  ) {
    return config.secondaryOptions.map((size) => createEmptySize(size));
  }

  return [createEmptySize()];
}

function createEmptyVariant(config: VariantConfig): ProductVariantInput {
  const type: VariantType = config.mode === "default" ? "DEFAULT" : "COLOR";

  return {
    type,
    label: "",
    images: [],
    sizes: createInitialSizes(config, type),
  };
}

function normalizeImages(images: ProductVariantInput["images"] | undefined) {
  return (images ?? []).map((image, index) => ({
    ...image,
    sortOrder: index,
    isPrimary: index === 0,
  }));
}

function normalizeSizes(sizes: ProductVariantSizeInput[]) {
  return sizes.map((size) => ({
    ...size,
    size: size.size ?? "",
    sku: size.sku ?? "",
    price: size.price ?? null,
    stock: Math.max(0, size.stock ?? 0),
    reservedStock: Math.max(0, size.reservedStock ?? 0),
    incomingStock: Math.max(0, size.incomingStock ?? 0),
    allowPreorder: size.allowPreorder ?? false,
  }));
}

function getVariantValueLabel(type: VariantType) {
  switch (type) {
    case "COLOR":
      return "Color";
    case "STORAGE":
      return "Storage";
    case "MATERIAL":
      return "Material";
    case "PACK_SIZE":
      return "Pack Size";
    case "STYLE":
      return "Style";
    case "OTHER":
    case "DEFAULT":
    default:
      return "Option";
  }
}

function getVariantValuePlaceholder(type: VariantType) {
  switch (type) {
    case "COLOR":
      return "Black";
    case "STORAGE":
      return "256GB";
    case "MATERIAL":
      return "Leather";
    case "PACK_SIZE":
      return "Pack of 6";
    case "STYLE":
      return "Classic";
    case "OTHER":
    case "DEFAULT":
    default:
      return "Option name";
  }
}

export default function ProductVariants({
  value,
  config,
  disabled = false,
  onChange,
}: ProductVariantsProps) {
  const variants = value.map((variant) => ({
    ...variant,
    images: variant.images ?? [],
    sizes: variant.sizes ?? [],
  }));

  function updateVariant(
    variantIndex: number,
    changes: Partial<ProductVariantInput>,
  ) {
    onChange(
      variants.map((variant, index) =>
        index === variantIndex ? { ...variant, ...changes } : variant,
      ),
    );
  }

  function addVariant() {
    onChange([...variants, createEmptyVariant(config)]);
  }

  function removeVariant(variantIndex: number) {
    onChange(variants.filter((_, index) => index !== variantIndex));
  }

  function handleVariantTypeChange(variantIndex: number, type: VariantType) {
    const variant = variants[variantIndex];

    if (!variant) {
      return;
    }

    updateVariant(variantIndex, {
      type,
      label: "",
      sizes: createInitialSizes(config, type),
    });
  }

  function updateVariantLabel(variantIndex: number, label: string) {
    updateVariant(variantIndex, { label });
  }

  function addVariantImage(variantIndex: number, imageKey: string | null) {
    if (!imageKey) {
      return;
    }

    const variant = variants[variantIndex];

    if (!variant) {
      return;
    }

    if (variant.images.length >= 4) {
      return;
    }

    updateVariant(variantIndex, {
      images: normalizeImages([
        ...variant.images,
        {
          imageKey,
          altText: "",
          sortOrder: variant.images.length,
          isPrimary: variant.images.length === 0,
        },
      ]),
    });
  }

  function removeVariantImage(variantIndex: number, imageIndex: number) {
    const variant = variants[variantIndex];

    if (!variant) {
      return;
    }

    updateVariant(variantIndex, {
      images: normalizeImages(
        variant.images.filter((_, index) => index !== imageIndex),
      ),
    });
  }

  function updateImageAltText(
    variantIndex: number,
    imageIndex: number,
    altText: string,
  ) {
    const variant = variants[variantIndex];

    if (!variant) {
      return;
    }

    updateVariant(variantIndex, {
      images: variant.images.map((image, index) =>
        index === imageIndex ? { ...image, altText } : image,
      ),
    });
  }

  function updateSizeField(
    variantIndex: number,
    sizeIndex: number,
    changes: Partial<ProductVariantSizeInput>,
  ) {
    const variant = variants[variantIndex];

    if (!variant) {
      return;
    }

    updateVariant(variantIndex, {
      sizes: normalizeSizes(
        variant.sizes.map((size, index) =>
          index === sizeIndex ? { ...size, ...changes } : size,
        ),
      ),
    });
  }

  function updateSizeStock(
    variantIndex: number,
    sizeIndex: number,
    stock: number,
  ) {
    updateSizeField(variantIndex, sizeIndex, { stock: Math.max(0, stock) });
  }

  function updateGenericStock(variantIndex: number, stock: number) {
    const variant = variants[variantIndex];

    if (!variant) {
      return;
    }

    const current = variant.sizes[0] ?? createEmptySize();

    updateVariant(variantIndex, {
      sizes: [
        {
          ...current,
          size: "",
          stock: Math.max(0, stock),
        },
      ],
    });
  }

  function addStorageRow(variantIndex: number) {
    const variant = variants[variantIndex];

    if (!variant) {
      return;
    }

    updateVariant(variantIndex, {
      sizes: [...variant.sizes, createEmptySize()],
    });
  }

  function removeStorageRow(variantIndex: number, sizeIndex: number) {
    const variant = variants[variantIndex];

    if (!variant || variant.sizes.length <= 1) {
      return;
    }

    updateVariant(variantIndex, {
      sizes: variant.sizes.filter((_, index) => index !== sizeIndex),
    });
  }

  function copyStorageToAll(variantIndex: number) {
    const source = variants[variantIndex];

    if (!source) {
      return;
    }

    onChange(
      variants.map((variant, index) => {
        if (index === variantIndex || variant.type !== "COLOR") {
          return variant;
        }

        const existing = new Map(
          variant.sizes.map((size) => [
            (size.size ?? "").trim().toLowerCase(),
            size,
          ]),
        );

        return {
          ...variant,
          sizes: source.sizes.map((sourceSize) => {
            const key = (sourceSize.size ?? "").trim().toLowerCase();
            const previous = existing.get(key);

            return previous
              ? { ...previous, price: sourceSize.price ?? null }
              : {
                  ...createEmptySize(sourceSize.size ?? ""),
                  price: sourceSize.price ?? null,
                };
          }),
        };
      }),
    );
  }

  return (
    <section className="space-y-3 sm:space-y-4">
      <datalist id="storage-options">
        {config.mode === "storage" &&
          config.secondaryOptions.map((option) => (
            <option key={option} value={option} />
          ))}
      </datalist>

      <div className="flex items-start justify-between gap-2 sm:gap-3">
        <div className="min-w-0">
          <h3 className="text-[11px] font-semibold text-[var(--admin-title)] sm:text-sm">
            Product Variants
          </h3>

          <p className="mt-0.5 max-w-[280px] text-[9px] leading-3.5 text-[var(--admin-muted)] sm:max-w-2xl sm:text-[11px] sm:leading-4">
            Add customer selectable options and define their inventory.
            {config.mode === "storage" &&
              " Each color can have several storage capacities."}
          </p>
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={addVariant}
          className="
            inline-flex h-7 shrink-0 items-center justify-center gap-1
            rounded-md border border-[var(--admin-card-border)]
            bg-[var(--admin-table-header-bg)] px-2.5 text-[9px] font-medium
            text-[var(--admin-table-title)] transition hover:opacity-90
            focus:outline-none disabled:pointer-events-none disabled:opacity-60
            sm:h-9 sm:gap-1.5 sm:rounded-[var(--admin-input-radius)]
            sm:px-3 sm:text-xs
          "
          style={{
            boxShadow: "0 1px 3px var(--admin-card-shadow)",
          }}
        >
          <Plus size={12} className="sm:h-[13px] sm:w-[13px]" />

          {config.mode === "storage" ? "Add Color" : "Add Variant"}
        </button>
      </div>

      {variants.length === 0 && (
        <div className="rounded-md border border-dashed border-[var(--admin-card-border)] px-3 py-6 text-center sm:rounded-lg sm:px-4 sm:py-5">
          <p className="text-[10px] font-medium text-[var(--admin-title)] sm:text-xs">
            No variants added
          </p>

          <p className="mt-0.5 text-[9px] leading-3.5 text-[var(--admin-muted)] sm:mt-1 sm:text-[11px] sm:leading-4">
            Add a variant only when customers need to choose an option.
          </p>
        </div>
      )}

      <div className="space-y-2 sm:space-y-3">
        {variants.map((variant, variantIndex) => {
          const type = variant.type as VariantType;

          const typeOption = getVariantTypeOption(type);

          const gridVariant =
            type === "COLOR" &&
            (config.mode === "apparel" || config.mode === "footwear");

          const footwearColor = type === "COLOR" && config.mode === "footwear";

          const storageVariant = type === "COLOR" && config.mode === "storage";

          const valueLabel = getVariantValueLabel(type);

          return (
            <article
              key={variant.id ?? `variant-${variantIndex}`}
              className="rounded-lg border border-[var(--admin-card-border)] bg-[var(--admin-card-bg)] p-2.5 shadow-sm sm:p-3"
            >
              <div className="mb-2.5 flex items-center justify-between gap-2 sm:mb-3 sm:gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <span className="text-[10px] font-semibold text-[var(--admin-title)] sm:text-xs">
                      Variant {variantIndex + 1}
                    </span>

                    <span className="rounded-full bg-[var(--admin-input-bg)] px-1.5 py-0.5 text-[8px] font-medium text-[var(--admin-muted)] sm:px-2 sm:text-[10px]">
                      {typeOption.label}
                    </span>
                  </div>

                  <p className="mt-0.5 max-w-[280px] truncate text-[8px] leading-3 text-[var(--admin-muted)] sm:max-w-none sm:text-[10px] sm:leading-4">
                    {typeOption.description}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => removeVariant(variantIndex)}
                  className="
                    inline-flex h-6 w-6 shrink-0 items-center justify-center
                    rounded-md border border-[var(--admin-button-secondary-border)]
                    bg-[var(--admin-button-secondary-bg)] text-[var(--user-danger)]
                    transition hover:bg-[var(--admin-button-secondary-hover)]
                    disabled:pointer-events-none disabled:opacity-50
                    sm:h-7 sm:w-7
                  "
                  aria-label={`Remove variant ${variantIndex + 1}`}
                >
                  <Trash2 size={12} className="sm:h-[13px] sm:w-[13px]" />
                </button>
              </div>

              <div className="grid gap-2 sm:grid-cols-2 sm:gap-2.5">
                <div>
                  <label className="mb-0.5 block text-[8px] font-medium text-[var(--admin-title)] sm:mb-1 sm:text-[10px]">
                    Variant Type
                  </label>

                  <select
                    value={type}
                    disabled={disabled}
                    onChange={(event) =>
                      handleVariantTypeChange(
                        variantIndex,
                        event.target.value as VariantType,
                      )
                    }
                    className={fieldClass}
                  >
                    {variantTypeOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-0.5 block text-[8px] font-medium text-[var(--admin-title)] sm:mb-1 sm:text-[10px]">
                    {valueLabel}
                  </label>

                  <input
                    type="text"
                    value={variant.label ?? ""}
                    disabled={disabled}
                    placeholder={getVariantValuePlaceholder(type)}
                    onChange={(event) =>
                      updateVariantLabel(variantIndex, event.target.value)
                    }
                    className={fieldClass}
                  />
                </div>
              </div>

              <div className="mt-2.5 rounded-md border border-[var(--admin-card-border)] bg-[var(--admin-input-bg)] p-2 sm:mt-3 sm:p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[9px] font-semibold text-[var(--admin-title)] sm:text-[10px]">
                      Variant Images
                    </p>

                    <p className="mt-0.5 text-[8px] text-[var(--admin-muted)] sm:text-[9px]">
                      Up to 4 images for this variant.
                    </p>
                  </div>

                  <span className="text-[8px] font-medium text-[var(--admin-muted)] sm:text-[9px]">
                    {variant.images.length}/4
                  </span>
                </div>

                {variant.images.length < 4 && (
                  <div className="mt-1.5 sm:mt-2">
                    <CloudinaryUploader
                      value={null}
                      folder="products/variants"
                      disabled={disabled}
                      onChange={(imageKey) =>
                        addVariantImage(variantIndex, imageKey)
                      }
                    />
                  </div>
                )}

                {variant.images.length > 0 && (
                  <div className="mt-1.5 grid grid-cols-4 gap-1.5 sm:mt-2 sm:gap-2">
                    {variant.images.map((image, imageIndex) => {
                      const previewUrl = getCloudinaryImageUrl(
                        image.imageKey,
                        "c_fill,w_240,h_240,f_auto,q_auto",
                      );

                      return (
                        <div
                          key={
                            image.id ??
                            `${variantIndex}-${imageIndex}-${image.imageKey}`
                          }
                          className="overflow-hidden rounded-md border border-[var(--admin-card-border)] bg-[var(--admin-card-bg)]"
                        >
                          <div className="relative aspect-square">
                            <img
                              src={
                                previewUrl ??
                                "/assets/images/placeholder-product.jpg"
                              }
                              alt={
                                image.altText ??
                                `Variant image ${imageIndex + 1}`
                              }
                              className="h-full w-full object-cover"
                            />

                            {imageIndex === 0 && (
                              <span className="absolute left-0.5 top-0.5 rounded bg-black/65 px-1 py-0.5 text-[7px] font-medium text-white sm:left-1 sm:top-1 sm:px-1.5 sm:text-[8px]">
                                Primary
                              </span>
                            )}

                            <button
                              type="button"
                              disabled={disabled}
                              onClick={() =>
                                removeVariantImage(variantIndex, imageIndex)
                              }
                              className="
                                absolute right-0.5 top-0.5 inline-flex h-4 w-4
                                items-center justify-center rounded bg-black/65
                                text-white hover:bg-black/80
                                disabled:pointer-events-none disabled:opacity-50
                                sm:right-1 sm:top-1 sm:h-5 sm:w-5
                              "
                              aria-label="Remove variant image"
                            >
                              <Trash2
                                size={9}
                                className="sm:h-[10px] sm:w-[10px]"
                              />
                            </button>
                          </div>

                          <input
                            type="text"
                            value={image.altText ?? ""}
                            disabled={disabled}
                            placeholder="Alt text"
                            onChange={(event) =>
                              updateImageAltText(
                                variantIndex,
                                imageIndex,
                                event.target.value,
                              )
                            }
                            className="
                              h-5 w-full border-0 border-t
                              border-[var(--admin-card-border)] bg-transparent
                              px-1 text-[8px] text-[var(--admin-input-text)]
                              outline-none sm:h-6 sm:px-1.5 sm:text-[9px]
                            "
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {gridVariant ? (
                <div className="mt-2.5 sm:mt-3">
                  <div className="mb-1.5 sm:mb-2">
                    <p className="text-[9px] font-semibold text-[var(--admin-title)] sm:text-[10px]">
                      {footwearColor ? "Footwear Size Stock" : "Size Stock"}
                    </p>

                    <p className="mt-0.5 text-[8px] text-[var(--admin-muted)] sm:text-[9px]">
                      {footwearColor
                        ? "Set available stock for each shoe size in this color."
                        : "Set available stock for each size in this color."}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6 sm:gap-2">
                    {variant.sizes.map((size, sizeIndex) => (
                      <div
                        key={size.id ?? `${variantIndex}-${sizeIndex}`}
                        className="rounded-md border border-[var(--admin-card-border)] bg-[var(--admin-card-bg)] p-1.5 sm:p-2"
                      >
                        <div className="mb-1 flex items-center justify-between gap-1 sm:mb-1.5">
                          <span className="text-[9px] font-semibold text-[var(--admin-title)] sm:text-[10px]">
                            {size.size}
                          </span>

                          <span className="text-[7px] text-[var(--admin-muted)] sm:text-[8px]">
                            stock
                          </span>
                        </div>

                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={size.stock ?? 0}
                          disabled={disabled}
                          onChange={(event) =>
                            updateSizeStock(
                              variantIndex,
                              sizeIndex,
                              Number(event.target.value) || 0,
                            )
                          }
                          className="
                            h-6 w-full rounded-md border
                            border-[var(--admin-input-border)]
                            bg-[var(--admin-input-bg)] px-1.5 text-[10px]
                            font-medium text-[var(--admin-input-text)]
                            outline-none focus:border-[var(--admin-input-focus)]
                            focus:ring-2 focus:ring-[var(--admin-input-focus)]/15
                            sm:h-7 sm:px-2 sm:text-[11px]
                          "
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ) : storageVariant ? (
                <div className="mt-2.5 rounded-md border border-[var(--admin-card-border)] bg-[var(--admin-card-bg)] p-2 sm:mt-3 sm:p-2.5">
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[9px] font-semibold text-[var(--admin-title)] sm:text-[10px]">
                        Storage &amp; Stock
                      </p>

                      <p className="mt-0.5 text-[8px] text-[var(--admin-muted)] sm:text-[9px]">
                        Add each capacity available in{" "}
                        {variant.label || "this color"}. Leave price empty to
                        use the product price.
                      </p>
                    </div>

                    {variants.length > 1 && (
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => copyStorageToAll(variantIndex)}
                        className="
                          shrink-0 rounded-md border
                          border-[var(--admin-card-border)] px-2 py-1
                          text-[8px] font-medium
                          text-[var(--admin-table-title)] hover:opacity-90
                          disabled:pointer-events-none disabled:opacity-60
                          sm:text-[10px]
                        "
                      >
                        Copy to all colors
                      </button>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    {variant.sizes.map((size, sizeIndex) => (
                      <div
                        key={size.id ?? `${variantIndex}-${sizeIndex}`}
                        className="grid grid-cols-[1fr_64px_84px_24px] items-end gap-1.5 sm:grid-cols-[1fr_96px_120px_28px] sm:gap-2"
                      >
                        <div>
                          <label className={miniLabelClass}>Storage</label>

                          <input
                            type="text"
                            list="storage-options"
                            value={size.size ?? ""}
                            disabled={disabled}
                            placeholder="256GB"
                            onChange={(event) =>
                              updateSizeField(variantIndex, sizeIndex, {
                                size: event.target.value,
                              })
                            }
                            onBlur={(event) =>
                              updateSizeField(variantIndex, sizeIndex, {
                                size: normalizeStorage(event.target.value),
                              })
                            }
                            className={fieldClass}
                          />
                        </div>

                        <div>
                          <label className={miniLabelClass}>Stock</label>

                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={size.stock ?? 0}
                            disabled={disabled}
                            onChange={(event) =>
                              updateSizeStock(
                                variantIndex,
                                sizeIndex,
                                Number(event.target.value) || 0,
                              )
                            }
                            className={fieldClass}
                          />
                        </div>

                        <div>
                          <label className={miniLabelClass}>
                            Price (optional)
                          </label>

                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={size.price ?? ""}
                            disabled={disabled}
                            placeholder="Base"
                            onChange={(event) =>
                              updateSizeField(variantIndex, sizeIndex, {
                                price:
                                  event.target.value === ""
                                    ? null
                                    : Number(event.target.value),
                              })
                            }
                            className={fieldClass}
                          />
                        </div>

                        <button
                          type="button"
                          disabled={disabled || variant.sizes.length <= 1}
                          onClick={() =>
                            removeStorageRow(variantIndex, sizeIndex)
                          }
                          aria-label="Remove storage option"
                          className="
                            inline-flex h-7 w-6 items-center justify-center
                            rounded-md text-[var(--user-danger)]
                            disabled:pointer-events-none disabled:opacity-40
                            sm:h-8 sm:w-7
                          "
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => addStorageRow(variantIndex)}
                    className="
                      mt-2 inline-flex items-center gap-1 text-[9px]
                      font-medium text-[var(--admin-table-title)]
                      disabled:pointer-events-none disabled:opacity-60
                      sm:text-[11px]
                    "
                  >
                    <Plus size={11} />
                    Add storage
                  </button>
                </div>
              ) : (
                <div className="mt-2.5 rounded-md border border-[var(--admin-card-border)] bg-[var(--admin-card-bg)] p-2 sm:mt-3 sm:p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[9px] font-semibold text-[var(--admin-title)] sm:text-[10px]">
                        Stock
                      </p>

                      <p className="mt-0.5 text-[8px] text-[var(--admin-muted)] sm:text-[9px]">
                        Available units for {variant.label || "this option"}.
                      </p>
                    </div>

                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={variant.sizes[0]?.stock ?? 0}
                      disabled={disabled}
                      onChange={(event) =>
                        updateGenericStock(
                          variantIndex,
                          Number(event.target.value) || 0,
                        )
                      }
                      className="
                        h-7 w-20 rounded-md border
                        border-[var(--admin-input-border)]
                        bg-[var(--admin-input-bg)] px-2 text-[10px]
                        font-medium text-[var(--admin-input-text)]
                        outline-none focus:border-[var(--admin-input-focus)]
                        focus:ring-2 focus:ring-[var(--admin-input-focus)]/15
                        sm:h-8 sm:w-24 sm:text-xs
                      "
                    />
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}