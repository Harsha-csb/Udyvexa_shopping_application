/**
 * Shared helper for the generated catalogue imagery used across UDYVEXA.
 * Keeping it here avoids duplicating the URL template in every data file.
 */
const IMAGE_ENDPOINT = 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image';

export const createImageUrl = (prompt, size = 'square') =>
  `${IMAGE_ENDPOINT}?prompt=${encodeURIComponent(prompt)}&image_size=${size}`;

export default createImageUrl;
