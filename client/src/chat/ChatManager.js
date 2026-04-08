export class ChatManager {
  constructor() {
    this.chatLog = document.getElementById('output-log');
  }

  addSystemMessage(message) {
    const div = document.createElement('div');
    div.style.color = '#ffffff';
    div.textContent = `[System] ${message}`;
    this.chatLog.appendChild(div);
    this.chatLog.scrollTop = this.chatLog.scrollHeight;
  }

  addChatMessage(senderName, message) {
    const div = document.createElement('div');
    div.textContent = `${senderName}: ${message}`;
    this.chatLog.appendChild(div);
    this.chatLog.scrollTop = this.chatLog.scrollHeight;
  }

  addCombatLogMessage(message) {
    const div = document.createElement('div');
    div.style.color = '#ffffff';
    div.textContent = `[Combat] ${message}`;
    this.chatLog.appendChild(div);
    this.chatLog.scrollTop = this.chatLog.scrollHeight;
  }
}
