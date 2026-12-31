const INVENTORY_STORAGE_KEY = "aurumJewelleryInventory";
const MAX_IMAGE_SIZE_BYTES = 1024 * 1024;

if (window.aurumDemoUser) {
  initializeJewelleryForm();
}

function initializeJewelleryForm() {
  document.querySelectorAll("[data-currency-label]").forEach((label) => {
    label.textContent = window.aurumLocalization.currencyLabel;
  });

  const form = document.querySelector("#jewellery-form");
  const nameInput = document.querySelector("#jewellery-name");
  const skuInput = document.querySelector("#sku");
  const quantityInput = document.querySelector("#quantity");
  const imageInput = document.querySelector("#image-input");
  const imageEmptyState = document.querySelector("#image-empty-state");
  const imagePreview = document.querySelector("#image-preview");
  const imagePreviewImage = document.querySelector("#image-preview-img");
  const imageFileName = document.querySelector("#image-file-name");
  const formStatus = document.querySelector("#form-status");
  let imageDataUrl = null;

  const numericInputs = [...form.querySelectorAll("[data-numeric]")];
  const requiredInputs = [...form.querySelectorAll("[required]")];

  function setFieldError(input, message) {
    input.setAttribute("aria-invalid", String(Boolean(message)));
    const errorMessage = document.querySelector(`#${input.id}-error`);
    if (errorMessage) {
      errorMessage.textContent = message;
    }
  }

  function clearValidationErrors() {
    form.querySelectorAll("[aria-invalid='true']").forEach((input) => {
      setFieldError(input, "");
    });
  }

  function setStatus(message, state = "success") {
    formStatus.textContent = message;
    formStatus.dataset.state = state;
  }

  function clearStatus() {
    formStatus.textContent = "";
    formStatus.removeAttribute("data-state");
  }

  function validateForm() {
    let firstInvalidInput = null;

    requiredInputs.forEach((input) => {
      const isMissing = !input.value.trim();
      setFieldError(input, isMissing ? "This field is required." : "");
      if (isMissing && !firstInvalidInput) {
        firstInvalidInput = input;
      }
    });

    numericInputs.forEach((input) => {
      const value = input.value.trim();
      let message = "";

      if (input.validity.badInput || (value && !Number.isFinite(Number(value)))) {
        message = "Enter a valid number.";
      } else if (value && Number(value) < 0) {
        message = "Value cannot be negative.";
      } else if (input === quantityInput && value && !Number.isInteger(Number(value))) {
        message = "Quantity must be a whole number.";
      }

      setFieldError(input, message);
      if (message && !firstInvalidInput) {
        firstInvalidInput = input;
      }
    });

    return firstInvalidInput;
  }

  function readSavedRecords() {
    const savedData = window.localStorage.getItem(INVENTORY_STORAGE_KEY);
    const records = savedData ? JSON.parse(savedData) : [];
    if (!Array.isArray(records)) {
      throw new TypeError("Saved inventory must be a list.");
    }
    return records;
  }

  function clearSelectedImage() {
    imageDataUrl = null;
    imageInput.value = "";
    imagePreviewImage.removeAttribute("src");
    imagePreview.hidden = true;
    imageEmptyState.hidden = false;
    imageFileName.textContent = "Optional · JPG, PNG, or WebP · up to 1 MB";
  }

  function numberOrNull(input) {
    return input.value.trim() ? Number(input.value) : null;
  }

  form.addEventListener("input", (event) => {
    if (event.target.matches("input, textarea")) {
      setFieldError(event.target, "");
      clearStatus();
    }
    if (event.target === nameInput && imageDataUrl) {
      imagePreviewImage.alt = nameInput.value.trim() || "Selected jewellery image";
    }
  });

  form.addEventListener("change", (event) => {
    if (event.target.matches("select")) {
      clearStatus();
    }
  });

  imageInput.addEventListener("change", () => {
    clearStatus();
    const imageFile = imageInput.files[0];
    if (!imageFile) {
      return;
    }

    if (!imageFile.type.startsWith("image/")) {
      clearSelectedImage();
      setStatus("Choose a valid image file.", "error");
      return;
    }

    if (imageFile.size > MAX_IMAGE_SIZE_BYTES) {
      clearSelectedImage();
      setStatus("Choose an image smaller than 1 MB for demo storage.", "error");
      return;
    }

    const reader = new FileReader();
    reader.addEventListener("load", () => {
      if (typeof reader.result !== "string") {
        setStatus("The selected image could not be previewed.", "error");
        return;
      }
      imageDataUrl = reader.result;
      imagePreviewImage.src = imageDataUrl;
      imagePreviewImage.alt = nameInput.value.trim() || "Selected jewellery image";
      imageEmptyState.hidden = true;
      imagePreview.hidden = false;
      imageFileName.textContent = imageFile.name;
    });
    reader.addEventListener("error", () => {
      clearSelectedImage();
      setStatus("The selected image could not be read.", "error");
    });
    reader.readAsDataURL(imageFile);
  });

  document.querySelector("#remove-image-button").addEventListener("click", () => {
    clearSelectedImage();
    clearStatus();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearStatus();

    const firstInvalidInput = validateForm();
    if (firstInvalidInput) {
      setStatus("Review the highlighted fields before saving.", "error");
      firstInvalidInput.focus();
      return;
    }

    let savedRecords;
    try {
      savedRecords = readSavedRecords();
    } catch {
      setStatus("Saved inventory is unavailable in this browser. No record was added.", "error");
      return;
    }

    const normalizedSku = skuInput.value.trim().toUpperCase();
    const duplicateSku = savedRecords.some(
      (record) => String(record?.sku ?? "").trim().toUpperCase() === normalizedSku,
    );
    if (duplicateSku) {
      setFieldError(skuInput, "This Item ID / SKU is already in use.");
      setStatus("Choose a unique Item ID / SKU before saving.", "error");
      skuInput.focus();
      return;
    }

    const record = {
      name: nameInput.value.trim(),
      sku: skuInput.value.trim(),
      category: form.elements.category.value,
      jewelleryType: form.elements.jewelleryType.value,
      purity: form.elements.purity.value,
      grossWeightGrams: numberOrNull(form.elements.grossWeight),
      netWeightGrams: numberOrNull(form.elements.netWeight),
      stoneWeightCarats: numberOrNull(form.elements.stoneWeight),
      description: form.elements.description.value.trim(),
      metalRate: numberOrNull(form.elements.metalRate),
      makingCharges: numberOrNull(form.elements.makingCharges),
      stoneCharges: numberOrNull(form.elements.stoneCharges),
      otherCharges: numberOrNull(form.elements.otherCharges),
      sellingPrice: numberOrNull(form.elements.sellingPrice),
      quantity: Number(quantityInput.value),
      stockStatus: form.elements.stockStatus.value,
      imageDataUrl,
      createdAt: new Date().toISOString(),
    };

    try {
      savedRecords.push(record);
      window.localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(savedRecords));
    } catch {
      setStatus("The item could not be saved. Browser storage may be full.", "error");
      return;
    }

    form.reset();
    clearSelectedImage();
    clearValidationErrors();
    setStatus(`${record.name} was saved to the demo inventory.`, "success");
  });

  document.querySelector("#cancel-button").addEventListener("click", () => {
    window.location.assign("dashboard.html");
  });
}