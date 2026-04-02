const ExcelJS = require('exceljs');

const generateExcel = async (data, columns) => {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Smart Attendance System';
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet('Attendance Report');

  // Define columns
  worksheet.columns = columns.map((col) => ({
    header: col.header,
    key: col.key,
    width: col.width || 20,
  }));

  // Style header row
  worksheet.getRow(1).font = { bold: true, size: 12 };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4F46E5' },
  };
  worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 12 };

  // Add data rows
  data.forEach((row) => {
    worksheet.addRow(row);
  });

  // Auto-fit rows
  worksheet.eachRow((row) => {
    row.alignment = { vertical: 'middle', horizontal: 'left' };
  });

  return workbook;
};

module.exports = generateExcel;
