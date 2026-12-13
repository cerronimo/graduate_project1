type Text = [tr: string, en: string];

// Copy for the decision and document dialogs from the Figma design. The dialogs
// are not shown yet: their buttons stay disabled until the workflow is confirmed.
export const advisorDialogs: Record<"approve" | "reject" | "correct" | "verify", { title: Text; text: Text; button: Text; success: Text }> = {
  approve: {
    title: ["Onaylayıp iletilsin mi?", "Approve and forward?"],
    text: [
      "Bu başvuru Koordinatör İncelemesi Bekleniyor aşamasına geçecek. Sonraki kararı koordinatör verir. Belge doğrulama durumu değişmez.",
      "This application will move to Awaiting Coordinator Review. The coordinator makes the next decision. The document verification state will not change.",
    ],
    button: ["Onayla ve ilet", "Approve and forward"],
    success: ["Başvuru onaylandı ve koordinatöre iletildi.", "Application approved and forwarded to the coordinator."],
  },
  reject: {
    title: ["Başvuru reddedilsin mi?", "Reject application?"],
    text: [
      "Gerekçeniz öğrenciye gösterilecek. Öğrenci başvuruyu düzeltip Öğrenci modülünden yeniden gönderebilir.",
      "Your reason will be visible to the student. They can correct the application and resubmit it through the Student module.",
    ],
    button: ["Başvuruyu reddet", "Reject application"],
    success: ["Başvuru reddedildi. Öğrenci başvuruyu düzeltip yeniden gönderebilir.", "Application rejected. The student can correct and resubmit it."],
  },
  correct: {
    title: ["Belge düzeltmesi iste", "Request document correction"],
    text: [
      "Öğrencinin kabul yazısında neyi düzeltmesi gerektiğini açıklayın. Bu işlem başvuru aşamasını değiştirmez.",
      "Explain what the student needs to correct in the acceptance letter. This will not change the application stage.",
    ],
    button: ["Düzeltme iste", "Request correction"],
    success: ["Belge düzeltmesi istendi. Başvuru aşaması değişmedi.", "Document correction requested. The application stage has not changed."],
  },
  verify: {
    title: ["Belge doğrulandı olarak işaretlensin mi?", "Mark document as verified?"],
    text: [
      "Yalnızca kabul yazısının doğrulama durumu değişir. Bu işlem başvuruyu onaylamaz veya iletmez.",
      "Only the acceptance letter verification state will change. This does not approve or forward the application.",
    ],
    button: ["Doğrulandı olarak işaretle", "Mark as verified"],
    success: ["Belge doğrulandı olarak işaretlendi. Başvuru aşaması değişmedi.", "Document marked as verified. The application stage has not changed."],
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
