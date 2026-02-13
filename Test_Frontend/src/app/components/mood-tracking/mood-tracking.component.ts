import { Component, AfterViewInit, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import Chart from 'chart.js/auto';
import { MoodTrackingService } from '../../services/mood-tracking.service';

interface MoodOption {
  label: string;
  score: number;
}

interface MoodQuestion {
  text: string;
  selected: number | null;
  options: MoodOption[];
}

interface MoodEntry {
  date: string;
  result: 'Happy' | 'Neutral' | 'Stressed';
}

@Component({
  selector: 'app-mood-tracking',
  templateUrl: './mood-tracking.component.html',
  styleUrls: ['./mood-tracking.component.css']
})
export class MoodQuizComponent implements OnInit {
  currentIndex: number = 0;
  showResult: boolean = false;
  result: string = '';
  averageScore: number = 0;
  moodScores: number[] = [];
  moodDates: string[] = [];
  chart: any;

  questions: MoodQuestion[] = [
    {
      text: "How do you feel when you wake up?",
      selected: null,
      options: [
        { label: "Energetic and ready", score: 2 },
        { label: "Okay, just normal", score: 1 },
        { label: "Tired and unmotivated", score: 0 }
      ]
    },
    {
      text: "How is your appetite today?",
      selected: null,
      options: [
        { label: "Normal or good", score: 2 },
        { label: "I’m not sure", score: 1 },
        { label: "I have no interest in eating", score: 0 }
      ]
    },
    {
      text: "How often have you smiled or laughed today?",
      selected: null,
      options: [
        { label: "Multiple times", score: 2 },
        { label: "Maybe once", score: 1 },
        { label: "Not at all", score: 0 }
      ]
    },
    {
      text: "Are you able to focus on tasks?",
      selected: null,
      options: [
        { label: "Yes, easily", score: 2 },
        { label: "A bit distracted", score: 1 },
        { label: "No, I can’t concentrate", score: 0 }
      ]
    },
    {
      text: "How do you feel about yourself today?",
      selected: null,
      options: [
        { label: "Confident and positive", score: 2 },
        { label: "Neutral", score: 1 },
        { label: "Down or worthless", score: 0 }
      ]
    },
    {
      text: "How are you handling stress today?",
      selected: null,
      options: [
        { label: "Managing it well", score: 2 },
        { label: "Somewhat overwhelmed", score: 1 },
        { label: "I feel anxious constantly", score: 0 }
      ]
    },
    {
      text: "What best describes your energy level?",
      selected: null,
      options: [
        { label: "High and active", score: 2 },
        { label: "Average", score: 1 },
        { label: "Low and drained", score: 0 }
      ]
    },
    {
      text: "Do you feel connected with people around you?",
      selected: null,
      options: [
        { label: "Yes, supported", score: 2 },
        { label: "Somewhat isolated", score: 1 },
        { label: "No, very disconnected", score: 0 }
      ]
    },
    {
      text: "How would you describe your sleep quality recently?",
      selected: null,
      options: [
        { label: "Good and restful", score: 2 },
        { label: "Interrupted", score: 1 },
        { label: "Poor and restless", score: 0 }
      ]
    },
    {
      text: "Are you interested in activities you usually enjoy?",
      selected: null,
      options: [
        { label: "Yes, very much", score: 2 },
        { label: "Somewhat", score: 1 },
        { label: "No interest at all", score: 0 }
      ]
    },
    {
      text: "How is your self-talk today?",
      selected: null,
      options: [
        { label: "Positive and encouraging", score: 2 },
        { label: "Mixed", score: 1 },
        { label: "Mostly critical or negative", score: 0 }
      ]
    },
    {
      text: "Have you felt overwhelmed recently?",
      selected: null,
      options: [
        { label: "No, I’m managing well", score: 2 },
        { label: "Sometimes", score: 1 },
        { label: "Very often", score: 0 }
      ]
    },
    {
      text: "How is your motivation level today?",
      selected: null,
      options: [
        { label: "High", score: 2 },
        { label: "Moderate", score: 1 },
        { label: "Very low", score: 0 }
      ]
    },
    {
      text: "Are you able to control your emotions?",
      selected: null,
      options: [
        { label: "Yes, most of the time", score: 2 },
        { label: "Occasionally", score: 1 },
        { label: "No, not really", score: 0 }
      ]
    },
    {
      text: "How hopeful do you feel about the future?",
      selected: null,
      options: [
        { label: "Very hopeful", score: 2 },
        { label: "Uncertain", score: 1 },
        { label: "Hopeless", score: 0 }
      ]
    }
  ];

 constructor(private http: HttpClient, private moodService: MoodTrackingService) {}

  ngOnInit() {
  const email = localStorage.getItem('userEmail') || '';
  if (email) {
    this.moodService.getUserMoodHistory(email).subscribe((data: any[]) => {
      console.log('Fetched mood data:', data);

      if (!Array.isArray(data)) {
        console.error('Expected an array but got:', typeof data, data);
        return;
      }

      const labels = data.map((entry: any) => entry.date);
      const scores = data.map((entry: any) => {
        const mood = (entry.result || '').toLowerCase();
        if (mood.includes('happy')) return 2;
        if (mood.includes('neutral')) return 1;
        return 0;
      });

      console.log('Parsed mood labels:', labels);
      console.log('Parsed mood scores:', scores);

      this.moodDates = labels;
      this.moodScores = scores;

      setTimeout(() => {
        this.renderMoodChart(this.moodDates, this.moodScores);
      }, 0); // ensure canvas is loaded
    });
  }
}


  onAnswerSelected(index: number, score: number) {
    this.questions[index].selected = score;
  }

  nextQuestion() {
    if (this.questions[this.currentIndex].selected !== null) {
      this.currentIndex++;
    } else {
      alert('Please select an option before continuing.');
    }
  }

  submitMoodQuiz() {
  const unanswered = this.questions.findIndex(q => q.selected === null);
  if (unanswered !== -1) {
    alert(`Please answer question ${unanswered + 1} before submitting.`);
    return;
  }

  const totalScore = this.questions.reduce((sum, q) => sum + (q.selected ?? 0), 0);
  this.averageScore = totalScore / this.questions.length;

  if (this.averageScore >= 1.5) {
    this.result = 'Happy';
  } else if (this.averageScore >= 1) {
    this.result = 'Neutral';
  } else {
    this.result = 'Stressed';
  }

  this.showResult = true;

  const email = localStorage.getItem('userEmail') || 'test@example.com';
  const formData = new FormData();
  formData.append('email', email);
  formData.append('mood', this.result);

  this.http.post('http://localhost:8000/save-mood', formData).subscribe({
    next: () => {
      this.moodService.getUserMoodHistory(email).subscribe((data: any[]) => {
        const labels = data.map(entry => entry.date);
        const scores = data.map(entry => {
          const mood = (entry.result || '').toLowerCase();
          if (mood.includes('happy')) return 2;
          if (mood.includes('neutral')) return 1;
          return 0;
        });

        this.moodDates = labels;
        this.moodScores = scores;
        this.renderMoodChart(this.moodDates, this.moodScores);
      });
    },
    error: (err: any) => console.error('Failed to save mood:', err)
  });
}


//   submitMoodQuiz() {
//     if (this.questions[this.currentIndex].selected === null) {
//       alert('Please select an option before submitting.');
//       return;
//     }

//     const totalScore = this.questions.reduce((sum, q) => sum + (q.selected ?? 0), 0);
//     this.averageScore = totalScore / this.questions.length;

//     if (this.averageScore >= 1.5) {
//       this.result = 'Happy 😊';
//     } else if (this.averageScore >= 1) {
//       this.result = 'Neutral 😐';
//     } else {
//       this.result = 'Stressed 😟';
//     }

//     this.showResult = true;

//     const email = localStorage.getItem('userEmail') || 'test@example.com';
//     const formData = new FormData();
//     formData.append('email', email);
//     formData.append('mood', this.result);

// //     this.moodService.getUserMoodHistory(email).subscribe((data: any) => {
// //   if (!Array.isArray(data)) {
// //     console.error('Expected an array but got:', data);
// //     return;
// //   }
// //   console.log(data);
// //   data.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

// //   const labels = data.map((entry: any) => entry.date);
// //   const scores = data.map((entry: any) => {
// //     if (entry.result.toLowerCase().includes('happy')) return 2;
// //     if (entry.result.toLowerCase().includes('neutral')) return 1;
// //     return 0;
// //   });

// //   this.moodDates = labels;
// //   this.moodScores = scores;
// //   this.renderMoodChart(this.moodDates, this.moodScores);
// // });
//   this.http.post('http://localhost:8000/save-mood', formData).subscribe({
//   next: () => {
//     const email = localStorage.getItem('userEmail') || 'test@example.com';

//     this.moodService.getUserMoodHistory(email).subscribe((data: MoodEntry[]) => {
//       // Optional sorting by date
//       data.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

//       const labels = data.map(entry => entry.date);
//       const scores = data.map(entry => {
//         if (entry.result.includes('Happy')) return 2;
//         if (entry.result.includes('Neutral')) return 1;
//         return 0;
//       });

//       this.moodDates = labels;
//       this.moodScores = scores;
//       this.renderMoodChart(this.moodDates, this.moodScores);
//     });
//   },
//   error: (err: any) => console.error('Failed to save mood:', err)
// });
  
//   }

  renderMoodChart(labels: string[], data: number[]) {
    const ctx = document.getElementById('moodChart') as HTMLCanvasElement;
    if (!ctx) return;

    if (this.chart) this.chart.destroy();

    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Mood Score Over Time',
          data,
          borderColor: '#7a49ff',
          backgroundColor: 'rgba(122, 73, 255, 0.2)',
          fill: true,
          tension: 0.3,
          pointRadius: 5,
          pointBackgroundColor: '#7a49ff'
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: {
            min: 0,
            max: 2,
            ticks: {
              stepSize: 0.5,
              callback: function (tickValue: string | number): string {
                const value = Number(tickValue);
                if (value >= 1.5) return 'Happy';
                if (value >= 1) return 'Neutral';
                return 'Stressed';
              }
            }
          }
        }
      }
    });
  }

  signOut() {
    localStorage.clear();
    window.location.href = '/login';
  }
}