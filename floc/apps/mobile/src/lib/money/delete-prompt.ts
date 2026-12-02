type PromptButton = { text: string; style?: "cancel" | "destructive"; onPress?: () => void };

export function deleteExpensePrompt(description: string, onDelete: () => void): { title: string; message: string; buttons: PromptButton[] } {
  const name = description.trim();
  return {
    title: name ? `Delete ${name}?` : "Delete this expense?",
    message: "It leaves the balances. Everyone's share is worked out again.",
    buttons: [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: onDelete },
    ],
  };
}
