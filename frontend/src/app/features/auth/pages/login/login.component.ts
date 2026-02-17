import { Component, inject } from '@angular/core';
import { FormGroup, Validators, ReactiveFormsModule, FormControl } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { LoginDto } from '../../../../core/models/login-dto.model';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [ReactiveFormsModule, CommonModule, RouterLink],
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.scss']
})
export class LoginComponent {
    submitted = false;
    loading = false;
    errorMessage = '';

    private authService = inject(AuthService);
    private router = inject(Router);

    title = 'Connexion';

    loginForm = new FormGroup({
        email: new FormControl('', [Validators.required, Validators.email]),
        password: new FormControl('', [Validators.required, Validators.minLength(3)])
    });

    onSubmit() {
        this.submitted = true;
        this.errorMessage = '';

        if (this.loginForm.valid) {
            this.loading = true;


            const credentials: LoginDto = {
                email: this.loginForm.value.email as string,
                password: this.loginForm.value.password as string
            };


            console.log('Envoie:', JSON.stringify(credentials, null, 2));

            this.authService.login(credentials).subscribe({
                next: (response) => {
                    console.log('Token:', response.token);
                    console.log('Role:', response.role);
                    if (response.role === 'admin') {
                        this.router.navigate(['/dashboard']);
                    } else if (response.role === 'librarian')  {
                        this.router.navigate(['/dashboard']);
                    } else {
                        this.router.navigate(['/catalog']);
                    }
                },
                error: (error) => {
                    console.error(' ERROR:', error);
                    this.errorMessage = error.status === 401
                        ? 'Email ou mot de passe incorrect'
                        : 'Erreur serveur';
                    this.loading = false;
                }
            });
        }
    }

    get f() { return this.loginForm.controls; }
}
