import { Injectable } from '@angular/core';
import { Subject }    from 'rxjs/Subject';

@Injectable()
export class MapUpdateService {

  // Observable string sources
  private mapUpdate = new Subject<any>();

  // Observable string streams
  mapUpdateEvent$ = this.mapUpdate.asObservable();

  // Service message commands
  updateMap() {
    this.mapUpdate.next();
  }

}
