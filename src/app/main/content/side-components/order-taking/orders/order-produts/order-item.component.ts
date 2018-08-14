import { IMAGE_END_POINT } from '../../../../../../core/security/global';
import { CommonService } from '../../../../../../core/services/common.service';
import { Order, OrderDetails, OrderOperation } from '../order-taking.model';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import { DataSource } from '@angular/cdk/collections';
import { OrderTakingService } from '../order-taking.service';
import { FuseUtils } from '../../../../../../core/fuseUtils';
import { Observable } from 'rxjs/Observable';
import { MatDialogRef } from '@angular/material/dialog';
import { Component, ViewChild, SimpleChanges, OnChanges, Input, Inject, AfterViewInit, ChangeDetectorRef, AfterViewChecked, OnInit, OnDestroy } from '@angular/core';
import { MatTableDataSource, MatSort, MAT_DIALOG_DATA, MatPaginator } from '@angular/material';
import { PaginateValue} from '../order-taking.model';
import { fuseAnimations } from '../../../../../../core/animations';
import { Subscription } from 'rxjs/Subscription';
/**
 * @title Table with sorting
 */

@Component({
  selector: 'order-item-detail',
  styleUrls: ['order-item.component.scss'],
  templateUrl: 'order-item.component.html',
  animations : fuseAnimations
})
export class OrderItems implements OnInit,OnDestroy{
  
  displayedColumns = ['id','image', 'name', 'quantity','price'];

  dataSource: FilesDataSource | null;

  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;

  downloadImagePath = IMAGE_END_POINT;

  orderDetailList:OrderDetails[]=[];

  onSigleOrderChanged:Subscription;
  orderId:number;

  isRejectedOrArrpoved: boolean = null;
  
  dataInitialized:boolean;
  constructor(public dialogRef: MatDialogRef<OrderItems>,private oTakService:OrderTakingService,@Inject(MAT_DIALOG_DATA) public data: Order,private commonService: CommonService){
      if(data.id){
        this.orderId=data.id;
        this.oTakService.getOrderById(data.id);
        if(data.status == 'APPROVED' || data.status == 'REJECTED'){
            this.isRejectedOrArrpoved = true;
        }
        else{
            this.isRejectedOrArrpoved = false;
        }
      }
    }

  ngOnInit() {
    this.dataSource = new FilesDataSource(this.oTakService, this.paginator, this.sort);

    this.onSigleOrderChanged = this.oTakService.onSigleOrderChanged.subscribe(
      value=>{
        this.orderDetailList = value;
      }
    )
  }

  approveOrRejectOrder(type:string){
    let operation:OrderOperation = new OrderOperation();
    operation.id = this.orderId;
    operation.status = type;
    operation.updatedBy = this.commonService.getManagerId();
    this.oTakService.performOperationOnOrder(operation,this.dialogRef);

  }

  ngOnDestroy(){
    this.onSigleOrderChanged.unsubscribe();
    this.orderId = null;
    this.isRejectedOrArrpoved = null;
  }

}

export class FilesDataSource extends DataSource<any>
{
    _filterChange = new BehaviorSubject('');
    _filteredDataChange = new BehaviorSubject('');

    get filteredData(): any
    {
        return this._filteredDataChange.value;
    }

    set filteredData(value: any)
    {
        this._filteredDataChange.next(value);
    }

    get filter(): string
    {
        return this._filterChange.value;
    }

    set filter(filter: string)
    {
        this._filterChange.next(filter);
    }

    constructor(
        private ordersService: OrderTakingService,
        private _paginator: MatPaginator,
        private _sort: MatSort
    )
    {
        super();
        this.filteredData = this.ordersService.orderDetails;
    }

    /** Connect function called by the table to retrieve one stream containing the data to render. */
    connect(): Observable<any[]>
    {
        const displayDataChanges = [
            this.ordersService.onSigleOrderChanged,
            this._paginator.page,
            this._filterChange,
            this._sort.sortChange
        ];
        return Observable.merge(...displayDataChanges).map(() => {
            let data = this.ordersService.orderDetails.slice();

            data = this.filterData(data);

            this.filteredData = [...data];

            data = this.sortData(data);

            // Grab the page's slice of data.
            const startIndex = this._paginator.pageIndex * this._paginator.pageSize;
            
            return data.splice(startIndex, this._paginator.pageSize);
        });

    }

    filterData(data)
    {
        if ( !this.filter )
        {
            return data;
        }
        return FuseUtils.filterArrayByString(data, this.filter);
    }

    sortData(data): any[]
    {
        if ( !this._sort.active || this._sort.direction === '' )
        {
            return data;
        }

        return data.sort((a, b) => {
            let propertyA: number | string = '';
            let propertyB: number | string = '';

            switch ( this._sort.active )
            {
                case 'name':
                    [propertyA, propertyB] = [a.item.name, b.item.name];
                    break;
                case 'quantity':
                    [propertyA, propertyB] = [a.item.itemQuantity, b.item.itemQuantity];
                    break;
                case 'price':
                    [propertyA, propertyB] = [a.item.unitPrice, b.item.unitPrice];
                    break;
            }

            const valueA = isNaN(+propertyA) ? propertyA : +propertyA;
            const valueB = isNaN(+propertyB) ? propertyB : +propertyB;

            return (valueA < valueB ? -1 : 1) * (this._sort.direction === 'asc' ? 1 : -1);
        });
    }

    disconnect()
    {
    }
}

