import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Report } from '../models/interfaces';

@Injectable({
  providedIn: 'root'
})
export class RevenueSharingService {
  private http = inject(HttpClient);


  public static BASE_URL: string = environment.BASE_URL;
  public static PAYMENT_URL: string = environment.PAYMENT_URL;

  getRevenue(id: string) {
    const url = `${RevenueSharingService.BASE_URL}${RevenueSharingService.PAYMENT_URL}/dashboard/${id}`;

    return lastValueFrom(this.http.get<Report[]>(url));
  }
}
