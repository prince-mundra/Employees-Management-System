import PDFDocument from "pdfkit";

const csvValue = (value) => {
    const text = value === undefined || value === null ? "" : String(value);
    return `"${text.replace(/"/g, '""')}"`;
};

export const sendCsv = (res, fileName, headers, rows) => {
    const output = [headers.map((header) => csvValue(header.label)).join(",")];
    rows.forEach((row) => output.push(headers.map((header) => csvValue(row[header.key])).join(",")));
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${fileName}.csv"`);
    return res.send(`\uFEFF${output.join("\n")}`);
};

export const sendPdf = (res, fileName, title, headers, rows) => {
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${fileName}.pdf"`);

    const document = new PDFDocument({ margin: 36, size: "A4" });
    document.pipe(res);
    document.fontSize(18).fillColor("#0f172a").text(title);
    document.moveDown(0.5);
    document.fontSize(9).fillColor("#64748b").text(`Generated ${new Date().toLocaleString()}`);
    document.moveDown();

    const columnWidth = 523 / headers.length;
    const writeHeader = () => {
        document.font("Helvetica-Bold").fontSize(8).fillColor("#0f172a");
        headers.forEach((header, index) => document.text(header.label, 36 + index * columnWidth, document.y, { width: columnWidth - 6 }));
        document.moveDown(0.8);
        document.moveTo(36, document.y).lineTo(559, document.y).strokeColor("#cbd5e1").stroke();
        document.moveDown(0.5);
    };

    writeHeader();
    document.font("Helvetica").fontSize(8).fillColor("#334155");
    rows.forEach((row) => {
        const y = document.y;
        if (y > 760) {
            document.addPage();
            writeHeader();
        }
        headers.forEach((header, index) => {
            document.text(String(row[header.key] ?? ""), 36 + index * columnWidth, y, { width: columnWidth - 6, ellipsis: true });
        });
        document.moveDown(1.8);
    });

    document.end();
};
