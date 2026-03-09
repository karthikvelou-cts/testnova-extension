function getSelectedCode(editor) {
  if (!editor) {
    return '';
  }

  const selection = editor.selection;
  if (selection && !selection.isEmpty) {
    return editor.document.getText(selection).trim();
  }

  return '';
}

module.exports = {
  getSelectedCode,
};