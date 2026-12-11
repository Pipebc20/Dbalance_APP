import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { AuthService } from '../../services/auth.service';
import Toastify from 'toastify-js';

@Component({
  selector: 'app-restablecer',
  templateUrl: './restablecer.component.html',
  styleUrls: ['./restablecer.component.scss']
})
export class RestablecerComponent implements OnInit {
  form: FormGroup;
  token = '';
  email = '';
  enlaceInvalido = false;
  cargando = false;
  verPassword = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private translate: TranslateService
  ) {
    this.form = this.fb.group(
      {
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmar: ['', [Validators.required]]
      },
      { validators: this.coinciden }
    );
  }

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token') || '';
    this.email = this.route.snapshot.queryParamMap.get('email') || '';
    this.enlaceInvalido = !this.token || !this.email;
  }

  private coinciden(c: AbstractControl): ValidationErrors | null {
    return c.get('password')?.value === c.get('confirmar')?.value ? null : { noCoinciden: true };
  }

  guardar(): void {
    if (this.form.invalid || this.cargando) {
      this.form.markAllAsTouched();
      return;
    }
    this.cargando = true;
    const password = this.form.value.password;
    this.authService.restablecerPassword(this.email, this.token, password).subscribe({
      next: () => {
        this.toast('RESET_SUCCESS', '#28a745');
        this.router.navigate(['/login']);
      },
      error: () => {
        this.cargando = false;
        this.enlaceInvalido = true;
        this.toast('RESET_INVALID_LINK', '#dc3545');
      }
    });
  }

  irALogin(): void {
    this.router.navigate(['/login']);
  }

  private toast(key: string, color: string): void {
    this.translate.get(key).subscribe((text: string) => {
      Toastify({ text, duration: 4000, gravity: 'top', position: 'right', backgroundColor: color }).showToast();
    });
  }
}
