import { MatDialogRef } from '@angular/material';
import { OrderList, Order, OrderDetails, OrderOperation, OrderHistory } from './order-taking.model';
import { CommonService } from '../../../../../core/services/common.service';
import { HttpRestClientService } from '../../../../../core/security/http-client.service';
import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs/Observable';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';

@Injectable()
export class OrderTakingService implements Resolve<any>
{
    orders: Order[] = [];
    orderDetails:OrderDetails[] =[];
    onOrdersChanged: BehaviorSubject<any> = new BehaviorSubject({});
    onSigleOrderChanged:BehaviorSubject<any> = new BehaviorSubject({});
    onOrderListChanged:BehaviorSubject<any> = new BehaviorSubject({});
    onOrderOperationChanged:BehaviorSubject<any> = new BehaviorSubject({});


    ordersEndPoint = "otak/order/getAllOrdersByManagerId";//manaderId;
    orderByIdEndPoints = "otak/order/getOrderById"//id
    performOperationOnOrderEndPoints = "otak/order/updateOrderByManager";
    usersList

    constructor(
        private http: HttpClient,
        private httpClient:HttpRestClientService,
        private commonService:CommonService
    )
    {
    }

    /**
     * Resolve
     * @param {ActivatedRouteSnapshot} route
     * @param {RouterStateSnapshot} state
     * @returns {Observable<any> | Promise<any> | any}
     */
    resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<any> | Promise<any> | any
    {

        this.getOrders();
        this.gerUsersList();
    }

    getOrders(pageNo?:number,size?:number){
        let managerId = this.commonService.getManagerId();
        if(managerId){
            let currentPage = this.commonService.getCurrentPage(pageNo);
            let pageSize        = this.commonService.getPageSize(size);
            let httpParams = new HttpParams().set("size",pageSize.toString()).set("page",currentPage.toString());
            this.httpClient.search(this.ordersEndPoint+"/"+managerId,httpParams).subscribe(
                (response:OrderList)=>{
                    if(response.content){
                        this.parseOrder(response);
                    }
                }
            )
        }
    }

    gerUsersList(){

    }

    getOrderById(id:number){
        this.httpClient.getData(this.orderByIdEndPoints+"/"+id).subscribe(
            (response:Order)=>{
                if(response.id){
                    this.orderDetails = response.orderDetailList;
                    this.onSigleOrderChanged.next(response.orderDetailList);
                }
            }
        )
    }

    performOperationOnOrder(data:OrderOperation,ref:MatDialogRef<any>){
        let managerId = this.commonService.getManagerId();
        if(managerId){
            this.httpClient.updateData(this.performOperationOnOrderEndPoints,data).subscribe(
                value=>{
                    if(ref){
                        ref.close();
                    }
                    this.httpClient.showMessage("Order "+data.status);
                    this.getOrders();
                },
                error=>{
                    this.httpClient.showMessage("Something went wrong. Please try later ");
                }
            )
        }
    }


    convertOrderHistoryGTMToLocal(historyList:OrderHistory[]){
        historyList.forEach(value=>{
            value.createdOn = this.commonService.convertGMTtoLocal(value.createdOn);
        });
    }


    parseOrder(orders:OrderList){
        this.orders = [];
        orders.content.forEach(value=>{
            value.dueDate = this.commonService.convertGMTtoLocal(new Date(value.dueDate));
            value.orderDate = this.commonService.convertGMTtoLocal(new Date(value.orderDate));
            if(value.orderHistory){
                if(value.orderHistory.length>0){
                    this.convertOrderHistoryGTMToLocal(value.orderHistory);
                }
            }
        });
        this.orders = orders.content;
        this.onOrderListChanged.next(orders);
        this.onOrdersChanged.next(orders.content);
    }
}
