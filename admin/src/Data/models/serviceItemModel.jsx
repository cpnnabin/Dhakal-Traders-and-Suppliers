/**
 * A single service card displayed on the Dhakal Traders public website.
 */
class ServiceItemModel {
  id;
  icon;
  accent;
  titleEn;
  titleNe;
  descEn;
  descNe;
  href;

  /**
   * Creates a [ServiceItemModel] with all service fields.
   * @param {Object} params
   */
  constructor({ id, icon, accent, titleEn, titleNe, descEn, descNe, href }) {
    this.id = id;
    this.icon = icon;
    this.accent = accent;
    this.titleEn = titleEn;
    this.titleNe = titleNe;
    this.descEn = descEn;
    this.descNe = descNe;
    this.href = href;
  }

  /**
   * Creates a [ServiceItemModel] from a JSON map returned by the API.
   * @param {Object} json
   * @returns {ServiceItemModel}
   */
  static fromJson(json) {
    return new ServiceItemModel({
      id: typeof json.id === 'number' ? json.id : parseInt(json.id, 10),
      icon: json.icon ?? '🌿',
      accent: json.accent ?? '#16a34a',
      titleEn: json.titleEn ?? '',
      titleNe: json.titleNe ?? '',
      descEn: json.descEn ?? '',
      descNe: json.descNe ?? '',
      href: json.href ?? '#services',
    });
  }

  /**
   * Converts this [ServiceItemModel] into a JSON map.
   * @returns {Object}
   */
  toJson() {
    return {
      id: this.id,
      icon: this.icon,
      accent: this.accent,
      titleEn: this.titleEn,
      titleNe: this.titleNe,
      descEn: this.descEn,
      descNe: this.descNe,
      href: this.href,
    };
  }
}

export default ServiceItemModel;
