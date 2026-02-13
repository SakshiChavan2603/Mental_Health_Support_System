import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginComponent } from './components/login/login.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { VirtualComponent } from './components/virtual/virtual.component';
import { MoodQuizComponent } from './components/mood-tracking/mood-tracking.component';
import { AiSupportComponent } from './components/ai-support/ai-support.component';
import { AiSupportService } from './services/ai-support.service';
import { CancelSessionComponent } from './components/cancel-session/cancel-session.component';
import { RescheduleSessionComponent } from './components/reschedule-session/reschedule-session.component';

// import { RegisterComponent } from './components/register/register.component';
@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    HomeComponent,
    VirtualComponent,
    MoodQuizComponent,
    AiSupportComponent,
    CancelSessionComponent,
    RescheduleSessionComponent,
    //RegisterComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    HttpClientModule,
    ReactiveFormsModule,
  ],
  providers: [AiSupportService],
  bootstrap: [AppComponent]
  
})
export class AppModule { }
