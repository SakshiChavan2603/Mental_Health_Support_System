import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { VirtualService } from 'src/app/services/virtual.service';// Import the service


@Component({
  selector: 'app-virtual',
  templateUrl: './virtual.component.html',
  styleUrls: ['./virtual.component.css']
})
export class VirtualComponent implements OnInit {

  selectedDate: string = '';
  selectedTime: string = '';
  userEmail: string = '';

  constructor(private service: VirtualService, private route: Router) { }

  ngOnInit(): void {

    this.userEmail = localStorage.getItem('userEmail') || ''; // Default to empty string if email is not found
    if (!this.userEmail) {
      this.route.navigate(['login'])
    }
  }

  timeSlots: string[] = [
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00'
];


  therapists = [
    {
      image: 'assets/img/therapist1.jpg',
      name: 'Dr. Sarah Johnson',
      specialization: 'Anxiety & Depression',
      availableTimes: ['10:00 AM', '2:00 PM', '4:00 PM']
    },
    {
      image: 'assets/img/therapist2.jpg',
      name: 'Dr. Michael Chen',
      specialization: 'Stress Management',
      availableTimes: ['9:00 AM', '1:00 PM', '3:00 PM']
    },
    {
      image: 'assets/img/therapist3.jpg',
      name: 'Dr. Emily Rodriguez',
      specialization: 'Relationship Counseling',
      availableTimes: ['11:00 AM', '2:30 PM', '5:00 PM']
    }
  ];

  signOut(): void {
    alert('Thank you for Visiting !! Sign Out Successfully!')
    this.route.navigate(['home'])
  }

  // Method to handle booking button click
  // bookSession(): void {
  //   if (!this.selectedDate || !this.selectedTime) {
  //     alert('Please select a date and time for your session.');
  //     return;
  //   }

  //   console.log(`Session booked on ${this.selectedDate} at ${this.selectedTime}`);
  //   alert(`Your session has been booked for ${this.selectedDate} at ${this.selectedTime}`);
  // }
  // bookSession(): void {

  //   if (!this.selectedDate || !this.selectedTime) {
  //     alert('Please select both a date and a time slot.');
  //     return;
  //   }
  //   const selectedDateTime = new Date(`${this.selectedDate}T${this.selectedTime}`);
  //   const currentDateTime = new Date();
  //   console.log(selectedDateTime);
  //   console.log(currentDateTime);
  // if (selectedDateTime <= currentDateTime) {
  //   alert('Unable to book session in the past. Please select a future date and time.');
  //   return;
  // }
  //     const bookingData = {
  //     date: this.selectedDate,
  //     time: this.selectedTime,
  //     email: this.userEmail 
  //   };

  //   this.service.bookSession(bookingData).subscribe(
  //     (response) => {
  //       if (response.message) {
  //         alert(`Your session has been booked for ${this.selectedDate} at ${this.selectedTime}`);
  //         this.selectedDate = '';
  //         this.selectedTime = '';
  //       } else if (response.error) {
  //         alert(response.error);
  //       }
  //     },
  //     (error) => {
  //       console.error('Error booking session:', error);
  //       alert('Failed to book the session. Please try again later.');
  //     }
  //   );
  // }  
bookSession(): void {
  // Step 1: Check if date and time are selected
  if (!this.selectedDate || !this.selectedTime) {
    alert('Please select both a date and a time slot.');
    return;
  }

  // Step 2: Clean the inputs
  const cleanedDate = this.selectedDate.trim();
  const cleanedTime = this.selectedTime.trim();

  // Step 3: Parse date and time
  const [year, month, day] = cleanedDate.split('-').map(Number);
  const [hour, minute] = cleanedTime.split(':').map(Number);

  // Step 4: Construct full Date object
  const selectedDateTime = new Date(year, month - 1, day, hour, minute);
  const currentDateTime = new Date();

  console.log('Raw selectedDate:', this.selectedDate);
  console.log('Raw selectedTime:', this.selectedTime);
  console.log('Parsed DateTime:', selectedDateTime);

  // Step 5: Check for invalid date
  if (isNaN(selectedDateTime.getTime())) {
    alert(`Unable to book session at ${cleanedDate} ${cleanedTime}. Please select a valid time.`);
    this.selectedDate = '';
    this.selectedTime = '';
    return;
  }

  // Step 6: Check if time is in the past
  if (selectedDateTime <= currentDateTime) {
    alert(`Unable to book session on ${cleanedDate} at ${cleanedTime}. Please select a future date and time.`);
    return;
  }

  // Step 7: Prepare data and call API
  const bookingData = {
    date: cleanedDate,
    time: cleanedTime,
    email: this.userEmail
  };

  this.service.bookSession(bookingData).subscribe(
    (response) => {
      if (response.message) {
        alert(`✅ Your session has been booked for ${cleanedDate} at ${cleanedTime}`);
        this.selectedDate = '';
        this.selectedTime = '';
      } else if (response.error) {
        alert(response.error);
      }
    },
    (error) => {
      console.error('Error booking session:', error);
      alert('❌ Failed to book the session. Please try again later.');
    }
  );
}


  goToHome() {
    this.route.navigate(['home'])
  }
}
