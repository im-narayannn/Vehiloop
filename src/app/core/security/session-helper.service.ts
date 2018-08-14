import { Injectable } from '@angular/core';
import { UserPermission} from '../model/model';
import {CurrentUser} from '../model/model';



import { LocalStorageService } from 'angular-2-local-storage';

@Injectable()
export class SessionHelperService {

    constructor(private _storage: LocalStorageService) {
    }

    previousState:any=[];

    set(key: string, value: any) {
        this._storage.set(key,value);
    }

    get<T>(key: string): T {
        var item = this._storage.get(key);
        if (!item || item == 'undefined' || item == null)
        {
          return null;
        }
        else
        {
          return <T>item;
        }

    }

    getUser(): CurrentUser {
        var userJson = this._storage.get('user');
        var user = null;
        if (userJson != 'undefined' && userJson != null)
        {
          user =  userJson;
        }

        return user;
      }

      setUser(user:CurrentUser) {
          if(user == null)
          {
            this._storage.set('user', null);
          }
          else
          {
          this._storage.set('user', user);
          }
        }

    hasPermission(permission : String)
    {
      var hasPermission = false;
      var userPermissions = this.getUser().authorities;
      if(userPermissions.filter(pri => pri.authority.toUpperCase() == permission.toUpperCase()).length > 0)
      {
        hasPermission = true;
      }

      return hasPermission;
    }

    hasAnyPermission(permissions : Array<String>)
    {
      var hasPermission = false;
      var userPermissions = this.getUser().authorities;

      for (var i = 0; i < permissions.length; i++) {

        var permission= permissions[i];
        if(userPermissions.filter(pri => pri.authority.toUpperCase() == permission.toUpperCase()).length > 0)
          {
            hasPermission = true;
            break;
          }
        }

        return hasPermission;
    }

    hasAllPermission(permissions : Array<String>)
    {
      var hasPermission = false;
      var userPermissions = this.getUser().authorities;

      for (var i = 0; i < permissions.length; i++) {

        var permission= permissions[i];

        if(userPermissions.filter(pri => pri.authority.toUpperCase() == permission.toUpperCase()).length > 0)
          {
            hasPermission = true;
          }
          else
          {
            hasPermission = false;
            break;
          }
        }

        return hasPermission;
    }

    removeAll() {
        this._storage.clearAll();
    }

    removeBykey(key:string ){
      this._storage.remove(key);
    }

}
