(() => {
  const INVENTORY_STORAGE_KEY = "aurumJewelleryInventory";

  function readRecords() {
    const savedData = window.localStorage.getItem(INVENTORY_STORAGE_KEY);
    const records = savedData === null ? [] : JSON.parse(savedData);
    if (!Array.isArray(records)) {
      throw new TypeError("Saved inventory must be a list.");
    }
    return records;
  }

  function writeRecords(records) {
    if (!Array.isArray(records)) {
      throw new TypeError("Inventory records must be a list.");
    }
    window.localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(records));
  }

  window.aurumInventoryStorage = Object.freeze({
    key: INVENTORY_STORAGE_KEY,
    readRecords,
    writeRecords,
  });
})();
