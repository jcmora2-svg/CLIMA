import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonItem,
  IonInput,
  IonButton,
  IonGrid,
  IonRow,
  IonCol,
  IonSpinner,
  IonIcon,
  IonChip,
  IonLabel,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  thermometerOutline,
  waterOutline,
  speedometerOutline,
  locationOutline,
  searchOutline,
} from 'ionicons/icons';
import { finalize } from 'rxjs/operators';
import { WeatherService } from '../../services/weather.service';
import { WeatherResponse, UbicacionPredefinida } from '../../models/weather';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonItem,
    IonInput,
    IonButton,
    IonGrid,
    IonRow,
    IonCol,
    IonSpinner,
    IonIcon,
    IonChip,
    IonLabel,
  ],
})
export class HomePage implements OnInit {
  private weatherService = inject(WeatherService);
  private cdr = inject(ChangeDetectorRef);

  latitud: number = -2.9001;
  longitud: number = -79.0059;
  ciudadActual: string = 'Cuenca, Ecuador';

  ubicaciones: UbicacionPredefinida[] = [
    { nombre: 'Cuenca', latitud: -2.9001, longitud: -79.0059 },
    { nombre: 'Quito', latitud: -0.1807, longitud: -78.4678 },
    { nombre: 'Guayaquil', latitud: -2.1894, longitud: -79.8891 },
  ];

  weatherData: WeatherResponse | null = null;
  cargando: boolean = false;
  errorMsg: string = '';

  constructor() {
    addIcons({
      thermometerOutline,
      waterOutline,
      speedometerOutline,
      locationOutline,
      searchOutline,
    });
  }

  ngOnInit() {
    this.consultarClima();
  }

  seleccionarUbicacion(ubi: UbicacionPredefinida) {
    this.latitud = ubi.latitud;
    this.longitud = ubi.longitud;
    this.ciudadActual = ubi.nombre;
    this.consultarClima();
  }

  buscarManual() {
    const latRaw = this.latitud as unknown;
    const lonRaw = this.longitud as unknown;

    if (
      latRaw === null ||
      latRaw === undefined ||
      String(latRaw).trim() === '' ||
      lonRaw === null ||
      lonRaw === undefined ||
      String(lonRaw).trim() === ''
    ) {
      this.errorMsg = 'Por favor ingrese valores de latitud y longitud.';
      this.cdr.detectChanges();
      return;
    }

    const lat = Number(latRaw);
    const lon = Number(lonRaw);

    if (
      Number.isNaN(lat) ||
      Number.isNaN(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      this.errorMsg = 'Ingrese una latitud (-90 a 90) y longitud (-180 a 180) válidas.';
      this.cdr.detectChanges();
      return;
    }

    this.latitud = lat;
    this.longitud = lon;
    this.ciudadActual = `Coordenadas (${lat}, ${lon})`;
    this.consultarClima();
  }

  consultarClima() {
    if (this.latitud === null || this.longitud === null) {
      this.errorMsg = 'Por favor ingrese valores válidos para latitud y longitud.';
      this.cdr.detectChanges();
      return;
    }

    this.cargando = true;
    this.errorMsg = '';
    this.cdr.detectChanges();

    this.weatherService
      .getTelemetry(this.latitud, this.longitud)
      .pipe(
        finalize(() => {
          this.cargando = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (data) => {
          this.weatherData = data;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error(err);
          this.errorMsg = 'Error al conectar con el servicio de telemetría Open-Meteo.';
          this.cdr.detectChanges();
        },
      });
  }
}