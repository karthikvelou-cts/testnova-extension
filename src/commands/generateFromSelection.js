const vscode = require('vscode');
const { generateTestsFromCode } = require('../api/testnovaApi');
const { getSelectedCode } = require('../utils/getSelectedCode');

async function generateFromSelectionCommand() {
  try {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
      vscode.window.showErrorMessage('TestNova: No active editor found.');
      return;
    }

    const selectedCode = getSelectedCode(editor);
    if (!selectedCode) {
      vscode.window.showErrorMessage('TestNova: Please select code to generate tests.');
      return;
    }

    vscode.window.showInformationMessage('Generating tests using TestNova...');

    const generatedTests = await vscode.window.withProgress(
      {
        location: vscode.ProgressLocation.Notification,
        title: 'Generating tests using TestNova...',
        cancellable: false,
      },
      async () => generateTestsFromCode(selectedCode)
    );

    const doc = await vscode.workspace.openTextDocument({
      content: generatedTests,
      language: 'javascript',
    });

    await vscode.window.showTextDocument(doc, {
      preview: false,
      viewColumn: vscode.ViewColumn.Beside,
    });

    vscode.window.showInformationMessage('TestNova: Tests generated from selection.');
  } catch (error) {
    const message = formatError(error);
    vscode.window.showErrorMessage(`TestNova: Failed to generate tests. ${message}`);
  }
}

function formatError(error) {
  if (error.response) {
    const status = error.response.status;
    const apiMessage =
      error.response.data?.message ||
      error.response.data?.error ||
      '';
    return apiMessage ? `(HTTP ${status}) ${apiMessage}` : `(HTTP ${status})`;
  }

  if (error.code === 'ECONNABORTED') {
    return 'Request timed out.';
  }

  return error.message || 'Unknown error.';
}

module.exports = {
  generateFromSelectionCommand,
};