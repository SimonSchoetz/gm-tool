const HEADER_SIZE = 122;
const INFO_HEADER_SIZE = 108;
const SRGB_COLOR_SPACE = 0x73524742;

// Uncompressed with an alpha channel (a BITMAPV4HEADER): a PNG would be compressed anew every frame.
export const encodeBmp = ({ data, width, height }: ImageData): Blob => {
  const buffer = new ArrayBuffer(HEADER_SIZE + data.length);
  const header = new DataView(buffer);
  header.setUint16(0, 0x424d);
  header.setUint32(2, buffer.byteLength, true);
  header.setUint32(10, HEADER_SIZE, true);
  header.setUint32(14, INFO_HEADER_SIZE, true);
  header.setInt32(18, width, true);
  // Negative: the rows run from top to bottom.
  header.setInt32(22, -height, true);
  header.setUint16(26, 1, true);
  header.setUint16(28, 32, true);
  header.setUint32(30, 3, true);
  header.setUint32(34, data.length, true);
  // The channel masks of RGBA bytes, the order `ImageData` has.
  header.setUint32(54, 0x000000ff, true);
  header.setUint32(58, 0x0000ff00, true);
  header.setUint32(62, 0x00ff0000, true);
  header.setUint32(66, 0xff000000, true);
  header.setUint32(70, SRGB_COLOR_SPACE, true);
  new Uint8Array(buffer).set(data, HEADER_SIZE);
  return new Blob([buffer], { type: 'image/bmp' });
};
