import { IMAGE_END_POINT } from '../../../../../../core/security/global';
import { CommonService } from '../../../../../../core/services/common.service';
import { Order, OrderDetails, OrderOperation, OrderHistory } from '../order-taking.model';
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
  selector: 'order-history-detail',
  styleUrls: ['order-history.component.scss'],
  templateUrl: 'order-history.component.html',
  animations : fuseAnimations
})
export class OrderHistoryComponent implements OnInit{

  
  dataInitialized:boolean;

  data:OrderHistory[] =[];
  constructor(public dialogRef: MatDialogRef<OrderHistoryComponent>,private oTakService:OrderTakingService,@Inject(MAT_DIALOG_DATA) public orderHistory: OrderHistory[],private commonService: CommonService){
      if(orderHistory){
        this.data = orderHistory;
        let orderHis:OrderHistory = new OrderHistory();
      }
    }

  ngOnInit() {

  }

  closeDialog(){
    this.dialogRef.close();
  }


}
