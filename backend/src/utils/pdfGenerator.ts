import PDFDocument from 'pdfkit';
import { IOrder } from '../models/Order';
import { env } from '../config/env';

export const generateInvoicePDF = (order: IOrder): Promise<Buffer> => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const buffers: Buffer[] = [];

      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);

      // Header
      doc.fontSize(20).text('PharmaLink DZ', { align: 'center' });
      doc.moveDown();
      doc.fontSize(16).text('INVOICE', { align: 'center' });
      doc.moveDown();

      // Order Info
      doc.fontSize(12);
      doc.text(`Order Number: ${order.orderNumber}`);
      doc.text(`Date: ${order.createdAt.toLocaleDateString()}`);
      doc.moveDown();

      // Items Table Header
      const tableTop = 200;
      doc.font('Helvetica-Bold');
      doc.text('Item', 50, tableTop);
      doc.text('Qty', 300, tableTop);
      doc.text('Unit Price', 380, tableTop);
      doc.text('Total', 480, tableTop);
      
      doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();
      doc.font('Helvetica');

      // Items
      let yPosition = tableTop + 25;
      order.items.forEach(item => {
        doc.text(item.productName, 50, yPosition);
        doc.text(item.quantity.toString(), 300, yPosition);
        doc.text(`${item.unitPrice.toFixed(2)} DZD`, 380, yPosition);
        doc.text(`${item.totalPrice.toFixed(2)} DZD`, 480, yPosition);
        yPosition += 20;
      });

      doc.moveTo(50, yPosition).lineTo(550, yPosition).stroke();
      yPosition += 15;

      // Totals
      doc.font('Helvetica-Bold');
      doc.text('Subtotal:', 380, yPosition);
      doc.text(`${order.subtotal.toFixed(2)} DZD`, 480, yPosition);
      yPosition += 20;

      doc.text('Tax (19%):', 380, yPosition);
      doc.text(`${order.tax.toFixed(2)} DZD`, 480, yPosition);
      yPosition += 20;

      doc.fontSize(14);
      doc.text('Total:', 380, yPosition);
      doc.text(`${order.totalPrice.toFixed(2)} DZD`, 480, yPosition);

      // Footer
      doc.fontSize(10).font('Helvetica');
      doc.text('Thank you for your business.', 50, 700, { align: 'center', width: 500 });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};
