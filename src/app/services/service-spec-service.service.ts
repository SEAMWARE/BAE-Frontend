import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { environment } from 'src/environments/environment';
import { applySort, PageRequest, PageResult } from '../models/pagination.model';
import { AssetType } from '../models/asset-type.model';
import type { ServiceSpecification, ServiceSpecification_Create, ServiceSpecification_Update } from 'src/app/models/tmf/service-catalog';

export type ProductSpecType = 'ProductSpecification' | 'BlueprintProductSpecification'

@Injectable({
  providedIn: 'root'
})
export class ServiceSpecServiceService {
  private http = inject(HttpClient);


  public static BASE_URL: string = environment.BASE_URL;
  public static SERVICE: string = environment.SERVICE;
  public static API_SERVICE_SPEC: string = environment.SERVICE_SPEC;

  async getServiceSpecByUserPaged(params: PageRequest, filter: Record<string, string> | undefined, status: string[], partyId: string): Promise<PageResult<ServiceSpecification>> {
    const codeParams: Record<string, string | number> = {
      limit: params.limit,
      offset: params.offset,
      'relatedParty.id': partyId,
    };
    applySort(params, codeParams);
    if (status && status.length > 0) {
      codeParams['lifecycleStatus'] = status.join(',');
    }
    const queryParams = { ...filter, ...codeParams };

    const url = `${ServiceSpecServiceService.BASE_URL}${ServiceSpecServiceService.SERVICE}${ServiceSpecServiceService.API_SERVICE_SPEC}`;
    const response = await lastValueFrom(this.http.get<ServiceSpecification[]>(url, { params: queryParams, observe: 'response' }));
    const items = response.body ?? [];
    const total = Number(response.headers.get('X-Total-Count') ?? items.length);
    return { items, total };
  }

  getServSpecById(id: string) {
    const url = `${ServiceSpecServiceService.BASE_URL}${ServiceSpecServiceService.SERVICE}${ServiceSpecServiceService.API_SERVICE_SPEC}/${id}`;

    return lastValueFrom(this.http.get<ServiceSpecification>(url));
  }

  /** The types of asset (plugins) that a service can be of. */
  getAssetTypes() {
    return this.http.get<AssetType[]>(`${ServiceSpecServiceService.BASE_URL}${environment.CHARGING}/api/assetManagement/assetTypes`, { params: { type: 'service' } });
  }

  postServSpec(body: ServiceSpecification_Create | Record<string, unknown>) {
    const url = `${ServiceSpecServiceService.BASE_URL}${ServiceSpecServiceService.SERVICE}${ServiceSpecServiceService.API_SERVICE_SPEC}`;
    return this.http.post<ServiceSpecification>(url, body);
  }

  updateServSpec(body: ServiceSpecification_Update | Record<string, unknown>, id: string) {
    const url = `${ServiceSpecServiceService.BASE_URL}${ServiceSpecServiceService.SERVICE}${ServiceSpecServiceService.API_SERVICE_SPEC}/${id}`;
    return this.http.patch<ServiceSpecification>(url, body);
  }

  deleteServSpec(id: string) {
    const url = `${ServiceSpecServiceService.BASE_URL}${ServiceSpecServiceService.SERVICE}${ServiceSpecServiceService.API_SERVICE_SPEC}/${id}`;
    return this.http.delete<unknown>(url);
  }
}
