import { OrderList } from '../orders/order-taking.model';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import { DataList, SecondCardAndChartData, ChartData } from './ordertaking-dashboard.model';
import { CommonService } from '../../../../../core/services/common.service';
import { HttpRestClientService } from '../../../../../core/security/http-client.service';
import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs/Observable';
import { HttpClient, HttpParams } from '@angular/common/http';

export const TODAY = 'Today';
export const YESTERDAY = 'Yesterday';
export const APPROVED = 'Approved';
export const ONHOLD = 'On Hold';
export const REJECTED = 'Rejected';
export const THISWEEK = 'This Week';
export const LASTWEEK = 'Last Week';
export const TWOWEEKAGO = '2 Week Ago';
export const VALUE = "Value";
export const VOLUME = "Volume";
export const ITEM = "Item";
export const CATEGORY = 'Category';

export const DAYS = ['SUN','MON','TUE','WED','THU','FRI','SAT'];


@Injectable()
export class OrderTakingDashboardService implements Resolve<any>
{
    projects: any[];
    widgets: any[];

    basicStatsFirstAndThirdCardEndPoints = "otak/order/getAllOrdersCountByCompanyId";//managerId;

    basicStatsForSecondAndChartEndPoints = "otak/order/getAllOrdersValueVolumeByCompanyId";//managerId or companyId

    basicStatsForFourthCardEndPoints     = "otak/order/getAllOrdersValueAvgByCompanyId";

    topFiveItemsEndPoints                = "otak/item/getTopSellingItemCategoryValueVolumeWiseByCompanyId";//managerId

    topTenOrderListEndPoints             = "otak/order/getAllOrdersByManagerId";//managerId

    onFirstAndThirdCardsDataChanged:BehaviorSubject<{}> = new BehaviorSubject([]);
    onSecondCardDataChanged:BehaviorSubject<{}> = new BehaviorSubject([]);
    onFourthCardDataChanged:BehaviorSubject<{}> = new BehaviorSubject([]);
    onChartDataChanged:BehaviorSubject<{}> = new BehaviorSubject([]);
    onPieChartChanged:BehaviorSubject<{}> = new BehaviorSubject([]);
    onTopTenOrderChanged:BehaviorSubject<{}> = new BehaviorSubject([]);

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
        this.getFirstAndThirdCardStats();
        this.getSecondCardAndChartStats();
        this.getFourthCardStats();
        this.getChartStats();
        this.getTopFiveItems();
        this.getTopTenOrderList();
    }






    getMonday(date?:Date){
        let d = new Date();
        var day = d.getDay(),
            diff = d.getDate() - day + (day == 0 ? -6:1); // adjust when day is sunday
        let dateDiff = new Date(d.setDate(diff));
        return dateDiff;
    }

    

    setParamsForChart(week:string){
        let fromDate:Date;
        let toDate:Date;
        if(week==null || week == undefined || week == THISWEEK){
            fromDate = this.getMonday(new Date());
        }
        else if(week == LASTWEEK){
            fromDate = this.getMonday(new Date());
            fromDate.setDate(fromDate.getDate()-7);
        }
        else if(week == TWOWEEKAGO){
            fromDate = this.getMonday(new Date());
            fromDate.setDate(fromDate.getDate()-14);
        }
        toDate = new Date(fromDate);
        toDate.setDate(toDate.getDate()+6);

        let dfString = this.commonService.convertDateTimeLocalToGMT(true,null,fromDate);
        let dtString = this.commonService.convertDateTimeLocalToGMT(false,null,toDate);
        let httpParams = new HttpParams().set("df",dfString).set("dt",dtString);
        return httpParams;
    }

    setParamsForDay(day:string){
        let httpParams;
        let dfString;
        let dtString;
        if(day == YESTERDAY){
            dfString = this.commonService.convertDateTimeLocalToGMT(true,1,null);
            dtString = this.commonService.convertDateTimeLocalToGMT(false,1,null);
        }
        else{
            dfString = this.commonService.convertDateTimeLocalToGMT(true,null,null);
            dtString = this.commonService.convertDateTimeLocalToGMT(false,null,null);    
        }
        return new HttpParams().set("df",dfString).set("dt",dtString).set("size","7").set("page","0");;
    }

    getTopTenOrderList(day?:string){
        let managerId = this.commonService.getManagerId();
        if(managerId){
            let params = this.setParamsForDay(day);
            this.httpClient.search(this.topTenOrderListEndPoints+"/"+managerId,params).subscribe(
                (response)=>{
                    this.onTopTenOrderChanged.next(response);
                },
                error=>{
                    this.httpClient.showMessage("Something went wrong. Please try later ");
                }
            )
        }
    }

    getTopFiveItems(week?:string){
        let managerId = this.commonService.getManagerId();
        if(managerId){
            let params = this.setParamsForChart(week);
            this.httpClient.search(this.topFiveItemsEndPoints+"/"+managerId,params).subscribe(
                data=>{
                    if(data){
                        this.onPieChartChanged.next(data);
                    }
                },
                value=>{
                    this.httpClient.showMessage("Something went wrong. Please try later");
                }
            )
        }
    }

    getChartStats(week?:string){
        let managerId = this.commonService.getManagerId();
        if(managerId){
            let params = this.setParamsForChart(week);
            this.httpClient.search(this.basicStatsForSecondAndChartEndPoints+"/"+managerId,params).subscribe(
                (result:any)=>{
                    if(result.content.length>0){
                        result.content.forEach(value=>{
                            value.date = this.commonService.convertGMTtoLocal(new Date(value.date));
                        })
                        this.onChartDataChanged.next(result.content);
                    }
                }
            )
        }
    }



    getFourthCardStats(fromDate?:Date,toDate?:Date){
        let managerId = this.commonService.getManagerId();
        if(managerId){
            let params = this.setParams(fromDate,toDate);
            this.httpClient.search(this.basicStatsForFourthCardEndPoints+"/"+managerId,params).subscribe(
                (result:any)=>{
                    if(result.content.length>0){
                        this.parseFourthCardData(result);
                    }
                }
            )
        }
    }

    parseFourthCardData(result:any){
        this.parseBasicData(result);
        this.onFourthCardDataChanged.next(result.content);
    }

    getFirstAndThirdCardStats(fromDate?:Date,toDate?:Date){
        let managerId = this.commonService.getManagerId();
        if(managerId){
            let params = this.setParams(fromDate,toDate);
            this.httpClient.search(this.basicStatsFirstAndThirdCardEndPoints+"/"+managerId,params).subscribe(
                (result:DataList)=>{
                    if(result.content.length>0){
                        this.parseFirstAndThirdCardData(result);
                    }
                }
            )
        }
    }

    parseFirstAndThirdCardData(result:any){
        this.parseBasicData(result);
        this.onFirstAndThirdCardsDataChanged.next(result.content);
    }

    getSecondCardAndChartStats(fromDate?:Date,toDate?:Date){
        let managerId = this.commonService.getManagerId();
        if(managerId){
            let params = this.setParams(fromDate,toDate);
            this.httpClient.search(this.basicStatsForSecondAndChartEndPoints+"/"+managerId,params).subscribe(
                (result:any)=>{
                    if(result.content.length>0){
                        this.parseSecondCardAndChart(result);
                    }
                }
            )
        }
    }

    parseSecondCardAndChart(result:any){
        this.parseBasicData(result);
        this.onSecondCardDataChanged.next(result.content);
    }

    parseBasicData(result:any){
        result.content.forEach(value=>{
           if(value.date){
               let currentDate = new Date();
               currentDate.setHours(0);
               currentDate.setMinutes(0);
               currentDate.setSeconds(0);
               currentDate.setMilliseconds(0);
               value.date = this.commonService.convertGMTtoLocal(value.date);
               value.date.setSeconds(0);
               value.date.setMilliseconds(0);
               if(value.date<currentDate){
                    value.dataDayOrPeriod = YESTERDAY;
               }
               else{
                   value.dataDayOrPeriod = TODAY;
               }
           }
        });
    }

    setParams(fromDate?:Date,toDate?:Date):HttpParams{
        let managerId = this.commonService.getManagerId();
        let dfString = this.commonService.convertDateTimeLocalToGMT(true,1,fromDate);
        let dtString = this.commonService.convertDateTimeLocalToGMT(false,null,toDate);
        let httpParams = new HttpParams().set("df",dfString).set("dt",dtString);
        return httpParams;
    }

    getProjects(): Promise<any>
    {
        return new Promise((resolve, reject) => {
            this.http.get('api/projects-dashboard-projects')
                .subscribe((response: any) => {
                    this.projects = response;
                    resolve(response);
                }, reject);
        });
    }

    getWidgets(): Promise<any>
    {
        return new Promise((resolve, reject) => {
            this.http.get('api/e-commerce-dashboard')
                .subscribe((response: any) => {
                    this.widgets = response;
                    resolve(response);
                }, reject);
        });
    }
}
