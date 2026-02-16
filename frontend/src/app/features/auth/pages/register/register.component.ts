import { Component, inject } from '@angular/core';
import { FormGroup, Validators, ReactiveFormsModule, FormControl, AbstractControl } from '@angular/forms';
import { CommonModule, NgIf } from '@angular/common';
import {  Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { RegisterDTO } from '../../../../models/register-dto.model';

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [ReactiveFormsModule, CommonModule, NgIf],
    templateUrl: './register.component.html',
    styleUrls: ['./register.component.scss']
})
export class RegisterComponent {
    submitted = false;
    loading = false;
    errorMessage = '';
    successMessage = '';

    private authService = inject(AuthService);
    private router = inject(Router);

    title = 'Inscription';

    //  RGPD front
    rgpdAccepted = new FormControl(false, [this.rgpdValidator]);

    registerForm = new FormGroup({
        firstname: new FormControl('', [Validators.required, Validators.maxLength(100)]),
        lastname: new FormControl('', [Validators.required, Validators.maxLength(100)]),
        phone: new FormControl('', [Validators.pattern(/^0[0-9]((\s[0-9]{2}){4}|[0-9]{8})$/)]),
        email: new FormControl('', [Validators.required, Validators.email, Validators.maxLength(255)]),
        password: new FormControl('', [
            Validators.required,
            Validators.pattern(/^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%^&+=!.*])(?=\S+$).{8,}$/)
        ])    });

    // Validator RGPD
    private rgpdValidator(control: AbstractControl): { [key: string]: any } | null {
        return control.value ? null : { rgpdNotAccepted: true };
    }

    onSubmit() {
        this.submitted = true;
        this.errorMessage = '';
        this.successMessage = '';

        // Vérif RGPD
        if (!this.rgpdAccepted.value) {
            this.submitted = true;
            return;
        }

        if (this.registerForm.valid) {
            this.loading = true;

            // Mapping Dto
            const registerData: RegisterDTO = {
                nom: this.registerForm.value.lastname!,
                prenom: this.registerForm.value.firstname!,
                email: this.registerForm.value.email!,
                password: this.registerForm.value.password!,
                numTelephone: this.registerForm.value.phone || null,
            };

            console.log('Envoie:', JSON.stringify(registerData, null, 2));

            this.authService.register(registerData).subscribe({
                next: (response) => {
                    this.successMessage = 'Compte créé ! Redirection...';
                    setTimeout(() => this.router.navigate(['/login']), 1000);
                },
                error: (error) => {
                    console.error('Enregistrement échoué:', error);
                    this.errorMessage = error.status === 400
                        ? 'Email déjà utilisé'
                        : 'Erreur création compte';
                    this.loading = false;
                }
            });
        }
    }

    get f() { return this.registerForm.controls; }
}
