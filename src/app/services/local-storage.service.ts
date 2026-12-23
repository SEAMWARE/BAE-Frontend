import { Injectable } from '@angular/core';
import {Category, LoginInfo} from "../models/interfaces";
import { nowEpochSeconds } from 'src/app/shared/date-utils';

@Injectable({
  providedIn: 'root'
})
export class LocalStorageService {

  // Set a value in local storage
  setItem(key: string, value: string): void {
    localStorage.setItem(key, value);
  }

  // Get a value from local storage
  getItem(key: string): string | null {
    return localStorage.getItem(key);
  }

  // Set an object in local storage
  setObject(key: string, value: object): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  // Get an object from local storage
  getObject(key: string): object | null {
    return JSON.parse(localStorage.getItem(key) || '{}');
  }

  // Remove a value from local storage
  removeItem(key: string): void {
    localStorage.removeItem(key);
  }

  addCategoryFilter(value: Category): void {
    const filters = JSON.parse(localStorage.getItem('selected_categories') || '[]');
    const index = filters.findIndex((item:Category) => item.id === value.id);
    if(index === -1) {
      filters.push(value);
      localStorage.setItem('selected_categories', JSON.stringify(filters));
    }
  }

  removeCategoryFilter(value: Category): void {
    const filters = JSON.parse(localStorage.getItem('selected_categories') || '[]') as Category[];
    const index = filters.findIndex((item:Category) => item.id === value.id);
    if(index > -1) {
      filters.splice(index,1);
      localStorage.setItem('selected_categories', JSON.stringify(filters));
    }
  }

  addLoginInfo(value: LoginInfo): void {
    localStorage.setItem("login_items", JSON.stringify(value));
  }

  removeLoginInfo(): void {
    localStorage.setItem("login_items", JSON.stringify({}));
  }

  // True when `login_items` holds a non-empty session whose expiry (minus a
  // 4s grace window) hasn't passed. Centralizes a check that used to be
  // hand-copied across ~40 components.
  isLoggedIn(): boolean {
    const aux = this.getObject('login_items') as LoginInfo;
    return JSON.stringify(aux) !== '{}' && ((aux.expire - nowEpochSeconds()) - 4) > 0;
  }

  // The current session, or null if not logged in / expired.
  getValidLoginInfo(): LoginInfo | null {
    return this.isLoggedIn() ? (this.getObject('login_items') as LoginInfo) : null;
  }

}