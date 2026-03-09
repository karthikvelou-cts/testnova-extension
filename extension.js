const vscode = require('vscode');
const { generateTestsCommand } = require('./src/commands/generateTests');
const { generateFromSelectionCommand } = require('./src/commands/generateFromSelection');

function activate(context) {
  const generateTestsDisposable = vscode.commands.registerCommand(
    'testnova.generateTests',
    (uri) => generateTestsCommand(uri)
  );

  const generateFromSelectionDisposable = vscode.commands.registerCommand(
    'testnova.generateFromSelection',
    () => generateFromSelectionCommand()
  );

  context.subscriptions.push(generateTestsDisposable, generateFromSelectionDisposable);
}

function deactivate() {}

module.exports = {
  activate,
  deactivate,
};