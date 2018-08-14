import { OrderHistoryComponent } from './order-history/order-history.component';
import { HttpRestClientService } from '../../../../../core/security/http-client.service';
import { CommonService } from '../../../../../core/services/common.service';
import { OrderItems } from './order-produts/order-item.component';
import { MatDialog } from '@angular/material/dialog';
import { PaginateValue, Order, OrderOperation, SUBMITTED,REJECTED,APPROVED} from './order-taking.model';
import { OrderList } from './order-taking.model';
import { Subscription } from 'rxjs/Subscription';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { OrderTakingService } from './order-taking.service';
import { DataSource } from '@angular/cdk/collections';
import { Observable } from 'rxjs/Observable';
import { fuseAnimations } from '../../../../../core/animations';
import { MatPaginator, MatSort } from '@angular/material';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import 'rxjs/add/operator/startWith';
import 'rxjs/add/observable/merge';
import 'rxjs/add/operator/map';
import 'rxjs/add/operator/debounceTime';
import 'rxjs/add/operator/distinctUntilChanged';
import 'rxjs/add/observable/fromEvent';
import { FuseUtils } from '../../../../../core/fuseUtils';

@Component({
    selector   : 'order-taking-products',
    templateUrl: './order-taking.component.html',
    styleUrls  : ['./order-taking.component.scss'],
    animations : fuseAnimations
})
export class OrderTakingComponent implements OnInit
{
    dataSource: FilesDataSource | null;
    displayedColumns = ['orderNo','outletName','contactPerson','orderDate','amount','assinee','status','operations'];

    @ViewChild(MatPaginator) paginator: MatPaginator;
    @ViewChild('filter') filter: ElementRef;
    @ViewChild(MatSort) sort: MatSort;

    public isLoadingResults:boolean;

    onOrderListChanged:Subscription;
    onOrderOperationChanged:Subscription;

    orderList:OrderList = new OrderList();

    constructor(
        private ordersService: OrderTakingService,
        public  dialog: MatDialog,
        private commonService: CommonService,
        private httpClient:HttpRestClientService
    )
    {
    }

    ngOnInit()
    {
        this.dataSource = new FilesDataSource(this.ordersService, this.paginator, this.sort);

        Observable.fromEvent(this.filter.nativeElement, 'keyup')
                  .debounceTime(150)
                  .distinctUntilChanged()
                  .subscribe(() => {
                      if ( !this.dataSource )
                      {
                          return;
                      }
                      this.dataSource.filter = this.filter.nativeElement.value;
                  });

        this.onOrderListChanged = this.ordersService.onOrderListChanged.subscribe(
            (result:OrderList)=>{
                if(result){
                    if(result.content){
                        this.isLoadingResults = false;
                        this.orderList = result;
                    }
                }
            }
        );
    }

    approveOrRejectOrder(type:string,order:Order){
        let operation:OrderOperation = new OrderOperation();
        operation.id = order.id;
        operation.status = type;
        operation.updatedBy = this.commonService.getManagerId();
        this.ordersService.performOperationOnOrder(operation,null);
    }

    openDialog(order:Order): void {
       // if(order.status != REJECTED && order.status != APPROVED){
            let dialogRef = this.dialog.open(OrderItems, {
                width: '80%',
                height:'80%',
                data: order
              });
          
              dialogRef.afterClosed().subscribe(result => {
              //   console.log('The dialog was closed');
              //   this.animal = result;
            });
       // }
      }

    openHistoryDialog(order:Order){
        if(order.orderHistory){
            if(order.orderHistory.length>0){
                let dialogRef = this.dialog.open(OrderHistoryComponent, {
                    width: '600px',
                    data: order.orderHistory
                  });
              
                  dialogRef.afterClosed().subscribe(result => {
                });
            }
            else{
                this.httpClient.showMessage(" History Not available");
            }
        }
        else{
            this.httpClient.showMessage(" History Not available");
        }
    }

    pageChanged(pageChange:PaginateValue){
        // console.log("page Changed");
          this.isLoadingResults=true;
          this.ordersService.getOrders(pageChange.pageIndex,pageChange.pageSize);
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
        this.filteredData = this.ordersService.orders;
    }

    /** Connect function called by the table to retrieve one stream containing the data to render. */
    connect(): Observable<any[]>
    {
        const displayDataChanges = [
            this.ordersService.onOrdersChanged,
            this._paginator.page,
            this._filterChange,
            this._sort.sortChange
        ];
        return Observable.merge(...displayDataChanges).map(() => {
            let data = this.ordersService.orders.slice();

            data = this.filterData(data);

            this.filteredData = [...data];

            data = this.sortData(data);

            // Grab the page's slice of data.
            const startIndex = this._paginator.pageIndex * this._paginator.pageSize;
            
            return data;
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
                // case 'id':
                //     [propertyA, propertyB] = [a.id, b.id];
                //     break;
                // case 'reference':
                //     [propertyA, propertyB] = [a.reference, b.reference];
                //     break;
                // case 'customer':
                //     [propertyA, propertyB] = [a.customer.firstName, b.customer.firstName];
                //     break;
                // case 'total':
                //     [propertyA, propertyB] = [a.total, b.total];
                //     break;
                // case 'payment':
                //     [propertyA, propertyB] = [a.payment.method, b.payment.method];
                //     break;
                // case 'status':
                //     [propertyA, propertyB] = [a.status[0].name, b.status[0].name];
                //     break;
                // case 'date':
                //     [propertyA, propertyB] = [a.date, b.date];
                //     break;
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
