import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit';
import { resolve } from 'node:path';

@Injectable()
export class PdfService {
  buildSimplePdf(title: string, lines: string[]): Promise<Buffer> {
    return new Promise((resolveBuffer, reject) => {
      const document = new PDFDocument({
        size: 'A4',
        pdfVersion: '1.4',
        margins: { top: 54, bottom: 58, left: 50, right: 50 },
        bufferPages: true,
        info: { Title: title, Author: 'Nhà trọ 826' },
      });
      const chunks: Buffer[] = [];
      document.on('data', (chunk: Buffer) => chunks.push(chunk));
      document.on('end', () => resolveBuffer(Buffer.concat(chunks)));
      document.on('error', reject);
      const fonts = resolve(__dirname, '../../../assets/fonts');
      document.registerFont('regular', resolve(fonts, 'NotoSans-Regular.ttf'));
      document.registerFont('bold', resolve(fonts, 'NotoSans-Bold.ttf'));
      document.font('bold').fontSize(17).fillColor('#155843').text(title);
      document.moveDown(0.8);
      document.font('regular').fontSize(10).fillColor('#253447');
      for (const line of lines) {
        if (/^-{3,}$/.test(line)) {
          document.moveDown(0.5);
          document
            .moveTo(50, document.y)
            .lineTo(545, document.y)
            .strokeColor('#dce3df')
            .stroke();
          document.moveDown(0.5);
        } else {
          document.text(line || ' ', { lineGap: 4, paragraphGap: 7 });
        }
      }
      const pages = document.bufferedPageRange();
      for (
        let index = pages.start;
        index < pages.start + pages.count;
        index++
      ) {
        document.switchToPage(index);
        document.font('regular').fontSize(8).fillColor('#64748b');
        document.text(
          `Nhà trọ 826  ·  Trang ${index + 1}/${pages.count}`,
          50,
          806,
          { lineBreak: false },
        );
      }
      document.end();
    });
  }
}
