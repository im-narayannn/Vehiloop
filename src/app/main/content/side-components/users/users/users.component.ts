import { Component, OnInit, ViewChild, AfterViewChecked, ChangeDetectorRef,OnDestroy} from '@angular/core';
import {UsersService } from './users.service';
import { DataSource } from '@angular/cdk/collections';
import { Observable } from 'rxjs/Observable';
import { fuseAnimations } from '../../../../../core/animations';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import 'rxjs/add/operator/startWith';
import 'rxjs/add/observable/merge';
import 'rxjs/add/operator/map';
import 'rxjs/add/operator/debounceTime';
import 'rxjs/add/operator/distinctUntilChanged';
import 'rxjs/add/observable/fromEvent';
import { FuseUtils } from '../../../../../core/fuseUtils';
import {MatDialog} from '@angular/material';
import {FuseRegisterComponent} from '../../pages/authentication/register-dialog/register.component';
import {User,UserSearch} from '../user.model';
import { Subscription } from 'rxjs/Subscription';

import {MatTableDataSource} from '@angular/material';
import {AccountDetailComponent} from '../../pages/authentication/account/account.component';

@Component({
    selector   : 'users-search-component',
    templateUrl: './users.component.html',
    styleUrls  : ['./users.component.scss'],
    animations : fuseAnimations
})
export class UsersComponent implements OnInit , AfterViewChecked,OnDestroy
{
    // dataSource: FilesDataSource | null;
    displayedColumns = ['id', 'firstName', 'middleName', 'lastName', 'email', 'contact', 'active'];

    resultPerPage:number=5;
    current_page:number=0;
    total:number=0;

    resultsPerPage=[{value:5,viewValue:'5'},{value:10,viewValue:'10'},{value:20,viewValue:'20'},{value:50,viewValue:'50'}];
    users:UserSearch[];
    serviceData:Subscription;
    searchingKey:string;

    search:string="";

    constructor(
        private userService: UsersService,
        public dialog:MatDialog,
        private changeDetectionRef:ChangeDetectorRef
    )
    {

    }

    ngOnInit()
    {
      //this.getUsers();
      this.serviceData=this.userService.onUserChanged.subscribe((data)=>{
        if(data){
          this.users=data.content;
          this.total=data.totalElements;
          this.current_page=data.number+1;
        }
      });
    }

    // getUsers(){
    //   this.users=this.userService.getUsers(null,null);
    //   this.usersExist=this.users.length==0?false:true;
    // }

    isUsersExist():boolean{
      if(this.users==null || this.users.length==0){
        return false;
      }
      else{
        return true;
      }
    }

    ngAfterViewChecked(){
      this.isUsersExist();
      // this.changeDetectionRef.detectChanges();
    }

    pageChanged(val:any){
      let pageNo=val;
      let resultPerPage=5;
      this.userService.getUsers(pageNo,resultPerPage);
    }

    applyFilterChange(filterValue: string) {

      filterValue = this.searchingKey.trim(); // Remove whitespace
      filterValue = this.searchingKey.toLowerCase(); // MatTableDataSource defaults to lowercase matches
    }



    openCreateUserDialog():void{
        let dialogRef = this.dialog.open(FuseRegisterComponent, {
        width: '400px',
        data: { parent: true}
      });

      dialogRef.afterClosed().subscribe(result => {
        if(result!=null || result !=undefined){

        }
        this.userService.getUsers(null,null);
      });
    }

    onUserClick(){
      this.openAccountDialog();
    }


    openAccountDialog():void{
      let dialogRef = this.dialog.open(AccountDetailComponent, {
        width: '400px',
        data: { parent: true}
      });

      dialogRef.afterClosed().subscribe(result => {
        if(result!=null || result !=undefined){

        }
        this.userService.getUsers(null,null);
      });
    }
    ngOnDestroy(){
      this.serviceData.unsubscribe();
    }

}

// export class FilesDataSource extends DataSource<any>
// {
//     _filterChange = new BehaviorSubject('');
//     _filteredDataChange = new BehaviorSubject('');
//
//     get filteredData(): any
//     {
//         return this._filteredDataChange.value;
//     }
//
//     set filteredData(value: any)
//     {
//         this._filteredDataChange.next(value);
//     }
//
//     get filter(): string
//     {
//         return this._filterChange.value;
//     }
//
//     set filter(filter: string)
//     {
//         this._filterChange.next(filter);
//     }
//
//     constructor(
//         private usersService: UsersService,
//         private _paginator: MatPaginator,
//         private _sort: MatSort
//     )
//     {
//         super();
//         this.filteredData = this.usersService.users;
//     }
//
//     /** Connect function called by the table to retrieve one stream containing the data to render. */
//     connect(): Observable<any[]>
//     {
//         const displayDataChanges = [
//             this.usersService.onUserChanged,
//             this._paginator.page,
//             this._filterChange,
//             this._sort.sortChange
//         ];
//
//         return Observable.merge(...displayDataChanges).map(() => {
//             let data = this.usersService.users.slice();
//
//             data = this.filterData(data);
//
//             this.filteredData = [...data];
//
//             data = this.sortData(data);
//
//             // Grab the page's slice of data.
//             const startIndex = this._paginator.pageIndex * this._paginator.pageSize;
//             return data.splice(startIndex, this._paginator.pageSize);
//         });
//     }
//
//     deleteUser(id:number){
//
//     }
//
//     filterData(data)
//     {
//         if ( !this.filter )
//         {
//             return data;
//         }
//         return FuseUtils.filterArrayByString(data, this.filter);
//     }
//
//     sortData(data): any[]
//     {
//         if ( !this._sort.active || this._sort.direction === '' )
//         {
//             return data;
//         }
//
//         return data.sort((a, b) => {
//             let propertyA: number | string = '';
//             let propertyB: number | string = '';
//
//             switch ( this._sort.active )
//             {
//                 case 'id':
//                     [propertyA, propertyB] = [a.id, b.id];
//                     break;
//                 case 'firstName':
//                     [propertyA, propertyB] = [a.firstName, b.firstName];
//                     break;
//                 case 'middleName':
//                     [propertyA, propertyB] = [a.middleName, b.middleName];
//                     break;
//                 case 'lastName':
//                     [propertyA, propertyB] = [a.lastName, b.lastName];
//                     break;
//                 case 'email':
//                     [propertyA, propertyB] = [a.email, b.email];
//                     break;
//                 case 'contact':
//                     [propertyA, propertyB] = [a.contact, b.contact];
//                     break;
//             }
//
//             const valueA = isNaN(+propertyA) ? propertyA : +propertyA;
//             const valueB = isNaN(+propertyB) ? propertyB : +propertyB;
//
//             return (valueA < valueB ? -1 : 1) * (this._sort.direction === 'asc' ? 1 : -1);
//         });
//     }
//
//     disconnect()
//     {
//     }
// }
