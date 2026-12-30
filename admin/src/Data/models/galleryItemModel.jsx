/**
 * A single photo or video item in the Dhakal Traders public website gallery.
 */
class GalleryItemModel {
  id;
  type;
  src;
  altEn;
  altNe;

  /**
   * Creates a [GalleryItemModel] with all gallery fields.
   * @param {Object} params
   */
  constructor({ id, type, src, altEn, altNe }) {
    this.id = id;
    this.type = type;
    this.src = src;
    this.altEn = altEn;
    this.altNe = altNe;
  }

  /**
   * Creates a [GalleryItemModel] from a JSON map returned by the API.
   * @param {Object} json
   * @returns {GalleryItemModel}
   */
  static fromJson(json) {
    return new GalleryItemModel({
      id: json.id ?? '',
      type: json.type ?? 'photo',
      src: json.src ?? '',
      altEn: json.altEn ?? '',
      altNe: json.altNe ?? '',
    });
  }

  /**
   * Converts this [GalleryItemModel] into a JSON map.
   * @returns {Object}
   */
  toJson() {
    return {
      id: this.id,
      type: this.type,
      src: this.src,
      altEn: this.altEn,
      altNe: this.altNe,
    };
  }
}

export default GalleryItemModel;
