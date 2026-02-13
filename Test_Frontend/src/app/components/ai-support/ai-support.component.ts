import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AiSupportService } from 'src/app/services/ai-support.service'; 

@Component({
  selector: 'app-ai-support',
  templateUrl: './ai-support.component.html',
  styleUrls: ['./ai-support.component.css']
})
export class AiSupportComponent implements OnInit {
  userMessage = '';
  chatHistory: { sender: string; message: string }[] = [];
  showChatbot: boolean = false;
  recognition: any;
  isListening: boolean = false;

  constructor(private aiService: AiSupportService, private route: Router) {}

  ngOnInit(): void {
    this.showChatbot = true;

    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.lang = 'en-US';
      this.recognition.continuous = false;
      this.recognition.interimResults = false;

      this.recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        this.userMessage = transcript;
        this.sendMessage();
      };

      this.recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        this.isListening = false;
      };

      this.recognition.onend = () => {
        this.isListening = false;
      };
    }
  }

  sendMessage(): void {
    if (!this.userMessage.trim()) return;

    const messageToSend = this.userMessage;
    this.chatHistory.push({ sender: 'You', message: messageToSend });

    this.aiService.getChatbotResponse(messageToSend).subscribe(
      (res) => {
        const botMessage = res.response || 'Sorry, I could not understand that.';
        this.chatHistory.push({ sender: 'MindMend AI', message: botMessage });
        this.speak(botMessage);
        this.userMessage = '';
      },
      (error) => {
        const errMsg = 'Sorry, failed to respond.';
        this.chatHistory.push({ sender: 'MindMend AI', message: errMsg });
        this.speak(errMsg);
        this.userMessage = '';
      }
    );
  }

  speak(text: string): void {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    window.speechSynthesis.speak(utterance);
  }

  startListening(): void {
    if (this.recognition && !this.isListening) {
      this.isListening = true;
      this.recognition.start();
    }
  }

  signOut(): void {
    alert('Thank you for Visiting !! Sign Out Successfully!');
    this.route.navigate(['home']);
  }
}
