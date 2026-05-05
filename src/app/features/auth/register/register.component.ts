import { Component, signal, inject, PLATFORM_ID, OnDestroy, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { MaterialModules } from '../../../shared/materials/material.collection';
import { DisableAutofillDirective } from '../../../shared/directives/disable-autofill.directive';
import { AuthService } from '../../../core/auth/services/auth.service';
import { AutoFocusDirective } from '../../../shared/directives/auto-focus.directive';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    RouterModule, 
    ...MaterialModules, 
    DisableAutofillDirective,
    AutoFocusDirective
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent implements OnDestroy, AfterViewInit {
  @ViewChild('userInput', { static: false }) userInput!: ElementRef;
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  hidePassword = signal(true);
  isLoading = signal(false);
  isVerifying = signal(false);
  errorMessage = signal<string | null>(null);
  
  // Lógica del Timer para OTP
  timerSeconds = signal(120);
  verificationCode = signal('');
  private timerInterval?: any;

  readonly registerForm: FormGroup = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)]],
    password: ['', [Validators.required, Validators.minLength(9), Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{9,}$/)]],
    firstName: ['', [Validators.required]],
    lastName: ['', [Validators.required]]
  });

  ngAfterViewInit(): void {
    // Dar foco al primer campo después de que la vista se inicialice
    setTimeout(() => {
      if (this.userInput) {
        this.userInput.nativeElement.focus();
      }
    }, 300);
  }

  ngOnDestroy(): void {
    this.stopTimer();
  }

  togglePassword(): void {
    this.hidePassword.update(prev => !prev);
  }

  onRegister(): void {
    if (this.registerForm.invalid) return;

    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.authService.register(this.registerForm.value).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.isVerifying.set(true);
        this.startTimer();
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err.message || 'Error al registrar usuario.');
      }
    });
  }

  onOtpChange(event: any): void {
    this.verificationCode.set(event.target.value);
  }

  verifyCode(): void {
    if (this.verificationCode().length < 6) return;

    this.isLoading.set(true);
    this.authService.verifyEmail(this.registerForm.value.email, this.verificationCode()).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.stopTimer();
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err.message || 'Código de verificación incorrecto.');
      }
    });
  }

  resetVerification(): void {
    this.isVerifying.set(false);
    this.stopTimer();
    this.timerSeconds.set(120);
  }

  private startTimer(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.stopTimer();
      this.timerInterval = setInterval(() => {
        if (this.timerSeconds() > 0) {
          this.timerSeconds.update(s => s - 1);
        } else {
          this.stopTimer();
        }
      }, 1000);
    }
  }

  private stopTimer(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }
  }

  formattedTime(): string {
    const minutes = Math.floor(this.timerSeconds() / 60);
    const seconds = this.timerSeconds() % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }
}