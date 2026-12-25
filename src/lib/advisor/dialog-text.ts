type Text = [tr: string, en: string];

// Copy for the advisor decision dialogs from the Figma design.
export const advisorDialogs: Record<"approve" | "reject", { title: Text; text: Text; button: Text }> = {
  approve: {
    title: ["Onaylayıp iletilsin mi?", "Approve and forward?"],
    text: [
      "Bu başvuru Koordinatör İncelemesi Bekleniyor aşamasına geçecek ve atanan koordinatörün listesinde görünecek. Belge doğrulama durumu değişmez.",
      "This application will move to Awaiting Coordinator Review and appear in the assigned coordinator's list. The document verification state will not change.",
    ],
    button: ["Onayla ve ilet", "Approve and forward"],
  },
  reject: {
    title: ["Başvuru reddedilsin mi?", "Reject application?"],
    text: [
      "Başvuru Danışman Tarafından Reddedildi olarak işaretlenecek. Gerekçeniz kararla birlikte kaydedilir ve öğrenci tarafından görülebilir.",
      "The application will be marked Rejected by Advisor. Your reason is saved with the decision and can be seen by the student.",
    ],
    button: ["Başvuruyu reddet", "Reject application"],
  },
};

export const advisorDialogCommon = {
  close: ["Pencereyi kapat", "Close dialog"],
  cancel: ["İptal", "Cancel"],
  reasonLabel: ["Öğrenciye gösterilecek gerekçe (zorunlu)", "Student-visible reason (required)"],
  reasonPlaceholder: ["Kısa bir açıklama yazın", "Enter a short explanation"],
  reasonRequired: ["Devam etmeden önce bir gerekçe yazın.", "Enter a non-blank reason before continuing."],
  saving: ["Kaydediliyor…", "Saving…"],
  saveFailed: ["Değişiklikleriniz kaydedilemedi. Lütfen tekrar deneyin.", "Your changes could not be saved. Please try again."],
} satisfies Record<string, Text>;
