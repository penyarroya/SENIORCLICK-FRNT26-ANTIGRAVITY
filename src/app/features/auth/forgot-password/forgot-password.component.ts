import { Component, signal, inject, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { MaterialModules } from '../../../shared/materials/material.collection';
import { DisableAutofillDirective } from '../../../shared/directives/disable-autofill.directive';
import { AuthService } from '../../../core/auth/services/auth.service';
import { AutoFocusDirective } from '../../../shared/directives/auto-focus.directive';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    RouterModule, 
    ...MaterialModules, 
    DisableAutofillDirective,
    AutoFocusDirective
  ],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss'
})
export class ForgotPasswordComponent implements AfterViewInit {
  @ViewChild('emailInput', { static: false }) emailInput!: ElementRef;

  ngAfterViewInit(): void {
    // Dar foco al primer campo después de que la vista se inicialice
    setTimeout(() => {
      if (this.emailInput) {
        this.emailInput.nativeElement.focus();
      }
    }, 300);
  }
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  hidePassword = signal(true);
  isLoading = signal(false);
  emailSent = signal(false);
  isFinished = signal(false);
  errorMessage = signal<string | null>(null);

  readonly forgotPasswordForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]]
  });

  readonly resetPasswordForm: FormGroup = this.fb.group({
    code: ['', [Validators.required, Validators.minLength(6)]],
    password: ['', [Validators.required, Validators.minLength(9), Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{9,}$/)]],
    confirmPassword: ['', [Validators.required]]
  }, { validators: this.passwordMatchValidator });

  togglePassword(): void {
    this.hidePassword.update(prev => !prev);
  }

  private passwordMatchValidator(g: FormGroup) {
    return g.get('password')?.value === g.get('confirmPassword')?.value
      ? null : { 'passwordsMismatch': true };
  }

  onSubmitEmail(): void {
    if (this.forgotPasswordForm.invalid) return;

    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.authService.forgotPassword(this.forgotPasswordForm.value.email).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.emailSent.set(true);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err.message || 'Error al enviar el código.');
      }
    });
  }

  onSubmitNewPassword(): void {
    if (this.resetPasswordForm.invalid) return;

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const data = {
      email: this.forgotPasswordForm.value.email,
      code: this.resetPasswordForm.value.code,
      newPassword: this.resetPasswordForm.value.password
    };

    this.authService.resetPassword(data).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.isFinished.set(true);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err.message || 'Código inválido o error al cambiar contraseña.');
      }
    });
  }
}