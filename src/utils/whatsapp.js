const openWhatsAppMessage = (phone, message) => {
  const cleanPhone = String(phone || '').replace(/\D/g, '');
  if (!cleanPhone) {
    return;
  }

  const phoneWithCountryCode =
    cleanPhone.length === 10 ? '91' + cleanPhone : cleanPhone;
  const whatsappUrl = `https://wa.me/${phoneWithCountryCode}?text=${encodeURIComponent(
    message
  )}`;

  window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
};

export const openPatientWhatsApp = (patient) => {
  if (!patient || !patient.contact) {
    return;
  }

  const message = `Hello ${patient.name}, this is a message from HealthCare.`;
  openWhatsAppMessage(patient.contact, message);
};

export const openAppointmentWhatsApp = (appointment) => {
  if (!appointment || !appointment.patientContact) {
    return;
  }

  const details = `${appointment.doctorName} on ${appointment.date} at ${appointment.time} (${appointment.type}, Reason: ${appointment.reason})`;
  let message;

  if (appointment.status === 'Scheduled') {
    message = `Hello ${appointment.patientName}, your appointment (${appointment.id}) with ${details} is Scheduled. Please arrive 10 minutes early. - HealthCare`;
  } else if (appointment.status === 'Completed') {
    message = `Hello ${appointment.patientName}, your appointment (${appointment.id}) with ${details} is Completed. Thank you for visiting HealthCare!`;
  } else if (appointment.status === 'Cancelled') {
    message = `Hello ${appointment.patientName}, your appointment (${appointment.id}) with ${details} has been Cancelled. Please contact us to reschedule. - HealthCare`;
  } else {
    message = `Hello ${appointment.patientName}, update for your appointment (${appointment.id}) with ${details}: Status is ${appointment.status}. - HealthCare`;
  }

  openWhatsAppMessage(appointment.patientContact, message);
};
