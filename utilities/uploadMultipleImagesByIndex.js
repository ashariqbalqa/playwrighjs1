const path = require('path');

/**
 * Upload multiple images silently by index (no OS file picker dialog).
 * For each image: click first empty tile -> wait for file input -> setInputFiles (no Gallery click).
 * setInputFiles() never opens the system dialog; we avoid clicking "Gallery" so the app doesn't trigger it.
 * @param {import('@playwright/test').Page} page - Playwright page object
 * @param {string} uploadTileBaseXpath - Base XPath for upload tiles (e.g., "//div[@class='file-input']")
 * @param {string} galleryInputXpath - XPath for the <input type="file"> under Gallery (in modal)
 * @param {number} startIndex - Starting index for images (e.g. 1)
 * @param {number} endIndex - Ending index for images (e.g. 4)
 * @param {string} basePath - Base path to the images folder (e.g. projectDir/test-data/dvi)
 * @param {string} extension - File extension (default: 'jpg'). Files expected: images-01.jpg, images-02.jpg, ...
 * @returns {Promise<void>}
 */
async function uploadMultipleImagesSilentByIndex(
    page,
    uploadTileBaseXpath,
    galleryInputXpath,
    startIndex,
    endIndex,
    basePath,
    extension = 'jpg'
) {
    const uploadTileXpath = `(${uploadTileBaseXpath})[1]`;
    const uploadTile = page.locator(uploadTileXpath);
    const galleryInput = page.locator(galleryInputXpath);

    for (let i = startIndex; i <= endIndex; i++) {
        try {
            // 1️⃣ If there is no empty tile left, stop
            const hasTile = await uploadTile.waitFor({ state: 'visible', timeout: 5000 }).then(() => true).catch(() => false);
            if (!hasTile) {
                console.log(`No more empty upload tiles found. Stopping loop at index: ${i}`);
                break;
            }

            // 2️⃣ Click first available empty tile (opens Media Upload modal; do NOT click Gallery – that opens OS file picker)
            await uploadTile.click();

            // 3️⃣ Wait for file input (same xpath as Katalon), then silent upload via setInputFiles only
            await galleryInput.waitFor({ state: 'attached', timeout: 10000 });

            const filePath = path.join(basePath, `images-0${i}.${extension}`);
            console.log(`Uploading image index ${i}: ${filePath}`);

            await galleryInput.setInputFiles(filePath);

            await page.waitForTimeout(2000);
        } catch (error) {
            console.error(`Error uploading image at index ${i}:`, error.message);
            continue;
        }
    }
}

module.exports = {
    uploadMultipleImagesSilentByIndex
};
