import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class StatsServiceService {
  private http = inject(HttpClient);

  public static BASE_URL: string = environment.BASE_URL;

  getStats() {
    const url = `${StatsServiceService.BASE_URL}/stats`;
    return lastValueFrom(this.http.get<{ services?: string[]; organizations?: string[] }>(url));
  }
}
