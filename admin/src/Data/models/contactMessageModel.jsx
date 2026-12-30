/**
 * A contact message submitted through the Dhakal Traders public website.
 */
class ContactMessageModel {
  id;
  name;
  email;
  phone;
  subject;
  message;
  status;
  createdAt;

  /**
   * Creates a [ContactMessageModel].
   * @param {Object} params
   */
  constructor({ id, name, email, phone, subject, message, status, createdAt }) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.phone = phone;
    this.subject = subject;
    this.message = message;
    this.status = status;
    this.createdAt = createdAt;
  }

  /**
   * Creates a [ContactMessageModel] from a JSON map returned by the API.
   * @param {Object} json
   * @returns {ContactMessageModel}
   */
  static fromJson(json) {
    return new ContactMessageModel({
      id: typeof json.id === 'number' ? json.id : parseInt(json.id, 10),
      name: json.name ?? '',
      email: json.email ?? '',
      phone: json.phone ?? '',
      subject: json.subject ?? '',
      message: json.message ?? '',
      status: json.status ?? 'pending',
      createdAt: json.createdAt ?? '',
    });
  }

  /**
   * Converts this [ContactMessageModel] into a JSON map.
   * @returns {Object}
   */
  toJson() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      phone: this.phone,
      subject: this.subject,
      message: this.message,
      status: this.status,
      createdAt: this.createdAt,
    };
  }
}

/**
 * A product quote / order inquiry submitted through the public website.
 */
class ProductInquiryModel {
  id;
  productName;
  qty;
  customerName;
  customerPhone;
  customerEmail;
  address;
  note;
  status;
  createdAt;

  /**
   * Creates a [ProductInquiryModel].
   * @param {Object} params
   */
  constructor({
    id,
    productName,
    qty,
    customerName,
    customerPhone,
    customerEmail,
    address,
    note,
    status,
    createdAt,
  }) {
    this.id = id;
    this.productName = productName;
    this.qty = qty;
    this.customerName = customerName;
    this.customerPhone = customerPhone;
    this.customerEmail = customerEmail;
    this.address = address;
    this.note = note;
    this.status = status;
    this.createdAt = createdAt;
  }

  /**
   * Creates a [ProductInquiryModel] from a JSON map returned by the API.
   * @param {Object} json
   * @returns {ProductInquiryModel}
   */
  static fromJson(json) {
    return new ProductInquiryModel({
      id: typeof json.id === 'number' ? json.id : parseInt(json.id, 10),
      productName: json.productName ?? '',
      qty: typeof json.qty === 'number' ? json.qty : parseInt(json.qty, 10) || 1,
      customerName: json.customerName ?? '',
      customerPhone: json.customerPhone ?? '',
      customerEmail: json.customerEmail ?? '',
      address: json.address ?? '',
      note: json.note ?? '',
      status: json.status ?? 'pending',
      createdAt: json.createdAt ?? '',
    });
  }

  /**
   * Converts this [ProductInquiryModel] into a JSON map.
   * @returns {Object}
   */
  toJson() {
    return {
      id: this.id,
      productName: this.productName,
      qty: this.qty,
      customerName: this.customerName,
      customerPhone: this.customerPhone,
      customerEmail: this.customerEmail,
      address: this.address,
      note: this.note,
      status: this.status,
      createdAt: this.createdAt,
    };
  }
}

export { ContactMessageModel, ProductInquiryModel };
