import jsPDF from 'jspdf';

export const generateRecordPDF = async (record) => {
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 20;
  let yPos = margin;

  pdf.setFillColor(52, 152, 219);
  pdf.rect(0, 0, pageWidth, 40, 'F');
  
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(24);
  pdf.setFont('helvetica', 'bold');
  pdf.text('MEDITRACK', margin, 20);
  
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  pdf.text('Medical Record System', margin, 28);

  pdf.setFontSize(9);
  const recordDate = new Date(record.createdAt).toLocaleDateString();
  pdf.text(`Record ID: ${record._id}`, pageWidth - margin - 60, 20);
  pdf.text(`Date: ${recordDate}`, pageWidth - margin - 60, 26);

  yPos = 50;

  pdf.setTextColor(0, 0, 0);
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Patient Information', margin, yPos);
  yPos += 8;

  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`Name: ${record.patientId?.name || 'N/A'}`, margin, yPos);
  yPos += 6;
  pdf.text(`Patient ID: ${record.patientId?.patientId || 'N/A'}`, margin, yPos);
  yPos += 6;
  pdf.text(`Blood Group: ${record.patientId?.bloodGroup || 'N/A'}`, margin, yPos);
  yPos += 10;

  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Doctor Information', margin, yPos);
  yPos += 8;

  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`Name: ${record.doctorId?.name || 'N/A'}`, margin, yPos);
  yPos += 6;
  pdf.text(`Specialization: ${record.doctorId?.specialization || 'N/A'}`, margin, yPos);
  yPos += 10;

  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Medical Details', margin, yPos);
  yPos += 8;

  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'normal');
  
  pdf.setFont('helvetica', 'bold');
  pdf.text('Diagnosis:', margin, yPos);
  pdf.setFont('helvetica', 'normal');
  yPos += 6;
  const diagnosisLines = pdf.splitTextToSize(record.diagnosis || 'N/A', pageWidth - 2 * margin);
  pdf.text(diagnosisLines, margin + 5, yPos);
  yPos += diagnosisLines.length * 5 + 5;

  pdf.setFont('helvetica', 'bold');
  pdf.text('Treatment:', margin, yPos);
  pdf.setFont('helvetica', 'normal');
  yPos += 6;
  const treatmentLines = pdf.splitTextToSize(record.treatment || 'N/A', pageWidth - 2 * margin);
  pdf.text(treatmentLines, margin + 5, yPos);
  yPos += treatmentLines.length * 5 + 5;

  if (record.medications && record.medications.length > 0) {
    pdf.setFont('helvetica', 'bold');
    pdf.text('Medications:', margin, yPos);
    yPos += 6;
    
    pdf.setFont('helvetica', 'normal');
    record.medications.forEach((med, index) => {
      const medicationText = typeof med === 'object' ? (med.name || med.medication || JSON.stringify(med)) : med;
      pdf.text(`${index + 1}. ${medicationText}`, margin + 5, yPos);
      yPos += 5;
    });
    yPos += 5;
  }

  if (record.notes) {
    pdf.setFont('helvetica', 'bold');
    pdf.text('Additional Notes:', margin, yPos);
    pdf.setFont('helvetica', 'normal');
    yPos += 6;
    const notesLines = pdf.splitTextToSize(record.notes, pageWidth - 2 * margin);
    pdf.text(notesLines, margin + 5, yPos);
  }

  pdf.setFontSize(8);
  pdf.setTextColor(128, 128, 128);
  pdf.text('This is a computer-generated medical record from Meditrack System', pageWidth / 2, pageHeight - 10, { align: 'center' });

  const fileName = `Medical_Record_${record.patientId?.patientId || 'Unknown'}_${new Date().getTime()}.pdf`;
  pdf.save(fileName);
};

export const generateHealthCardPDF = async (patientData) => {
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: [85.6, 53.98]
  });

  const cardWidth = 85.6;
  const cardHeight = 53.98;

  // pdf.setFillColor(41, 128, 185);
  // pdf.rect(0, 0, cardWidth, cardHeight, 'F');
  pdf.setFillColor(41, 128, 185);
  pdf.rect(0, 0, cardWidth, 15, 'F');

  pdf.setFillColor(255, 255, 255);
  pdf.rect(0, 11, cardWidth, cardHeight, 'F');
  
  // mmmm
  pdf.setFillColor(52, 152, 219);
  pdf.circle(70, 10, 20, 'F');
  
  pdf.setFillColor(53, 152, 219);
  pdf.circle(15, 45, 15, 'F');
  ////
  //
  pdf.setFillColor(224, 234, 250);
  pdf.circle(6, 6, 3.5, 'F');

   pdf.setTextColor(41, 128, 185);
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.text('M',4.03, 7.65);
  //
  ////
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(10);
  pdf.setFont('helvetica', 'bold');
  pdf.text('MEDITRACK', 11, 5.5);
  
  pdf.setFontSize(5);
  pdf.setFont('helvetica', 'normal');
  pdf.text('Digital Health Card', 11, 8.5);

  pdf.setFontSize(5);
  pdf.setFont('helvetica', 'normal');
  pdf.text('Patient ID', cardWidth - 5, 5, { align: 'right' });
  pdf.setFontSize(7);
  pdf.setFont('helvetica', 'bold');
  pdf.text(patientData.patientId || 'N/A', cardWidth - 5, 9, { align: 'right' });

  let yPos = 16;

  pdf.setFontSize(5);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(0, 0, 0);
  pdf.text('Full Name', 5, yPos);
  pdf.setFontSize(8);
  pdf.setFont('helvetica', 'bold');
  pdf.text(patientData.name || 'N/A', 5, yPos + 3);


  //mob
  // yPos += 5;
  // pdf.setFontSize(5);
  // pdf.setFont('helvetica', 'normal');
  // pdf.text('Date of Birth', 5, yPos);
  // pdf.setFontSize(6);
  // pdf.setFont('helvetica', 'normal');
  // const mob = patientData.phone
  //   ? new String(patientData.phone).toLocaleDateString('en-GB')
  //   : 'Not provided';
  // pdf.text(mob, 5, yPos + 3)


  yPos += 9;

  pdf.setFontSize(5);
  pdf.setFont('helvetica', 'normal');
  pdf.text('Date of Birth', 5, yPos);
  pdf.setFontSize(6);
  pdf.setFont('helvetica', 'normal');
  const dob = patientData.dateOfBirth 
    ? new Date(patientData.dateOfBirth).toLocaleDateString('en-GB')
    : 'Not provided';
  pdf.text(dob, 5, yPos + 3);

  if (patientData.gender) {
    pdf.setFontSize(5);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Gender', 30, yPos);
    pdf.setFontSize(6);
    pdf.text(patientData.gender, 30, yPos + 3);
  }

  yPos += 8;

  pdf.setFontSize(5);
  pdf.setFont('helvetica', 'normal');
  pdf.text('Email', 5, yPos);
  pdf.setFontSize(5.5);
  const email = patientData.email || 'Not provided';
  pdf.text(email.length > 30 ? email.substring(0, 30) + '...' : email, 5, yPos + 3);
  yPos += 7;

  pdf.setFontSize(5);
  pdf.setFont('helvetica', 'normal');
  pdf.text('Address', 5, yPos);
  pdf.setFontSize(5.5);
  const address = patientData.address || 'Not provided';
  const addressLines = pdf.splitTextToSize(address, 45);
  pdf.text(addressLines.slice(0, 2), 5, yPos + 3);

  if (patientData.bloodGroup) {
    const bgX = cardWidth - 18;
    const bgY = 20;
    const bgWidth = 13;
    const bgHeight = 18;

    pdf.setFillColor(231, 76, 60);
    pdf.roundedRect(bgX, bgY, bgWidth, bgHeight, 2, 2, 'F');
    
    pdf.setDrawColor(255, 255, 255);
    pdf.setLineWidth(0.3);
    pdf.roundedRect(bgX, bgY, bgWidth, bgHeight, 2, 2, 'S');

    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(4);
    pdf.setFont('helvetica', 'normal');
    pdf.text('BLOOD', bgX + bgWidth / 2, bgY + 4, { align: 'center' });
    pdf.text('GROUP', bgX + bgWidth / 2, bgY + 7, { align: 'center' });
    
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'bold');
    pdf.text(patientData.bloodGroup, bgX + bgWidth / 2, bgY + 13, { align: 'center' });
    
    pdf.setFontSize(8);
    // pdf.text('⚕', bgX + bgWidth / 2, bgY + 17, { align: 'center' });
  }

  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(4);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`Generated: ${new Date().toLocaleDateString()}`, 5, cardHeight - 3);
  pdf.text(`Records: ${patientData.recordsCount || 0}`, cardWidth - 5, cardHeight - 3, { align: 'right' });

  pdf.setFontSize(6);
  pdf.text('⚕', cardWidth - 5, cardHeight - 6, { align: 'right' });

  const fileName = `Health_Card_${patientData.patientId}_${patientData.name.replace(/\s+/g, '_')}.pdf`;
  pdf.save(fileName);
};
