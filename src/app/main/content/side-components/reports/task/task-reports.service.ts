import { TaskList } from './../../todo/todo.model';
import { CommonService } from '../../../../../core/services/common.service';
import { BasicData, UserStats, BarChartData, BarChartOverallData, BubbleData, BarChartDataNumber, BarChartDataObject, NewReport, AssigneeTaskReport } from './task-reports.model';
import { HttpRestClientService } from '../../../../../core/security/http-client.service';
import { SessionHelperService } from '../../../../../core/security/session-helper.service';
import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs/Observable';
import { HttpClient, HttpClientModule, HttpParams, HttpResponse, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject } from  "rxjs/BehaviorSubject";

import { DatePipe } from '@angular/common';
import {BubbleGraphResult , Graph, Data, DAILY, WEEKLY, MONTHLY, YEARLY}  from './task-reports.model';

@Injectable()
export class TaskReportsService implements Resolve<any>
{
    projects: any[];
    widgets: any[];
    userNames:string[];
    chartName:string = "";
    barChartData :BarChartData[] = new Array<BarChartData>();

    bubbleAverageNumber:number;

    averagePaymentCollected:number=0;

    completedTaskLabel = "Completed Task Percentage"
    pendingTaskLabel   = "Pending Task Percentage"
    visitCompletionLabel = "Visit Completion Percentage";
    averagePaymentLabel = "Average Payment Collected";


    basicData :BasicData = new BasicData();
    previousWeekData :BasicData = new BasicData();

    graphResult:Graph[]= new Array<Graph>();
    
    cardDataChanged :  BehaviorSubject<any> = new BehaviorSubject([]);
    previousWeekCardDataChanged :  BehaviorSubject<any> = new BehaviorSubject([]);
    bubbleChartDataChanged :  BehaviorSubject<any> = new BehaviorSubject([]);
    sortedUserListChanged :  BehaviorSubject<any> = new BehaviorSubject([]);

    barCharDataChanged :  BehaviorSubject<any> = new BehaviorSubject([]);

    onReportsChanged        :  BehaviorSubject<any> = new BehaviorSubject(null);
    onTaskRawDataChanged    :  BehaviorSubject<any> = new BehaviorSubject(null);

    _avgOfAllStatsEndPoints  = "reports/tasks/avgDashboard";

    
    _userListTaskCompletion     = "reports/tasks/avg/line/taskCompletion";//?mid=99&gt=66"
    _userListTaskPending        = "reports/tasks/avg/line/taskPending";
    _userListOutletVisited      = "reports/tasks/avg/line/visits";
    _userListPaymentCollection  = "reports/tasks/avg/line/paymentCollection";
    _yearlyReports              = "reports/report/yearWise/"//1?year=2018"
    _weekWiseReports            = "reports/report/weekWise/"//4?week=43&year=4"
    _monthWiseReports           = "reports/report/monthWise/"//1?month=6&year=2018
    _dateWiseReports            = "reports/report/dateWise/"//23?date=23"

    _testForReportExcel         = "tasks/task/getTaskDashboardDataByManagerId/";
 
    constructor(
        private sessionHelper  : SessionHelperService,
        private httpClient : HttpRestClientService,
        private commonService : CommonService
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

        this.getInitialStats();
    }

    getInitialStats(){
        // let fromDate = this.commonService.getPreviousDays(8);
        // let toDate   = this.commonService.getPreviousDays(1);

        // let previousWeekFrom = this.commonService.getPreviousDays(14);
        // let previousToDate   = this.commonService.getPreviousDays(8);

        // this.getCardsStats(fromDate,toDate,"THIS");
        // this.getCardsStats(previousWeekFrom,previousToDate,"PREVIOUS");
        // this.getAverageUserList();

        let date= new Date();
        date.setDate(date.getDate()-1);
        this.getDateWiseReports(date);
    }

    // getAllStatsAvg(fromDate?:Date,toDate?:Date){
    //     this.getCardsStats(fromDate,toDate);
    //     //this.getAverageUserList();
    //     //this.getBubbleChartData(fromDate,toDate);
    //     this.previousWeekCardDataChanged.next(new BasicData());
    // }

    getUserListApi(chartTitle:string){
        let api = ""
        
        if(chartTitle == undefined || chartTitle == null){
            api = this._userListTaskCompletion;
            this.chartName = this.completedTaskLabel;
        }
        else if( chartTitle == this.completedTaskLabel){
            api = this._userListTaskCompletion;
            this.chartName = this.completedTaskLabel;
        }
        else if(chartTitle == this.averagePaymentLabel){
             api = this._userListPaymentCollection;
             this.chartName = this.averagePaymentLabel;
        }
        else if(chartTitle == this.pendingTaskLabel){
            api = this._userListTaskPending;
            this.chartName = this.pendingTaskLabel;
        }
        else if(chartTitle == this.visitCompletionLabel){
            api = this._userListOutletVisited;
           this.chartName = this.visitCompletionLabel;
        }
        return api;     
    }

    downloadTaskSampleFile(){
        let downloadurl = "tasks/task/downloadCSVFile";
        this.httpClient.getData(downloadurl).subscribe(
            response=>{
                
            }
        )
    }


    getYearlyReports(selectedYear:number){
        let managerId = this.commonService.getManagerId();
        if(managerId){
            let params = new HttpParams();
            params = params.append('year',selectedYear.toString());
            this.commonReportService(this._yearlyReports+managerId,params);
        }
    }

    getMonthlyReports(month:number,selectedYear:number){
        let managerId = this.commonService.getManagerId();
        if(managerId){
            let params = new HttpParams();
            params = params.append('year',selectedYear.toString());
            params = params.append('month',month.toString());
            this.commonReportService(this._monthWiseReports+managerId,params);
        }
    }

    getWeeklyReports(week:number,year:number){
        let managerId = this.commonService.getManagerId();
        if(managerId){
            let params = new HttpParams();
            params = params.append('week',week.toString());
            params = params.append('year',year.toString());
            this.commonReportService(this._weekWiseReports+managerId,params);
        }
    }

    getDateWiseReports(date:Date){
        let convertedDate = this.commonService.convertDateTimeLocalToGMT(true,null,date);
        let managerId = this.commonService.getManagerId();
        if(managerId){
            let params = new HttpParams();
            params = params.append('date',convertedDate);
            this.commonReportService(this._dateWiseReports+managerId,params);
        }
    }

    commonReportService(url:string,params:HttpParams){
        this.httpClient.search(url,params).subscribe(
            response=>{
                if(response){
                    this.onReportsChanged.next(response);
                }
            }
        )
    }


    // getAverageUserList(chartTitle?:string,gt?:boolean,df?:Date,dt?:Date){
    //     let mId = this.getManagerId();
    //     if(mId){
    //         let params = new HttpParams();
    //         params = params.append('mId',mId.toString());
    //         if(gt){
    //             params = params.append('gtAvg',"true");
    //         }
    //         else{
    //             params = params.append('gtAvg',"false");
    //         }
    //         params = this.setParams(df,dt,params);
    //         let api=this.getUserListApi(chartTitle);
    //         this.httpClient.search(api,params).subscribe(
    //             httpResponse=>{
    //                 if(httpResponse){
    //                     this.parseUserForBarChart(httpResponse);
    //                     this.sortedUserListChanged.next(httpResponse);
    //                 }
    //             },
    //             error=>{
    //                 this.httpClient.showMessage("Something went wrong. Please try later");
    //             }
    //         )
    //     }
    // }

    getChartDatafromRawReport(report : NewReport, chartType:string, isGreaterThanReport:boolean){
        this.userNames = [];
        this.barChartData = [];
        let actualData = new BarChartData();
        let averageData = new BarChartData();
        actualData.data = [];
        averageData.data = [];
        let userList :AssigneeTaskReport[] = [];
        let actualLabel:string = "";
        let averageLabel: string = "";



        report.assigneeTaskReportList.forEach(value=>{
            
            //averageData.data.push(this.bubbleAverageNumber);
            if(chartType == this.pendingTaskLabel){
                if(isGreaterThanReport){
                    if(value.pendingTaskPercent > report.averageLineOfPendingTask){
                        this.userNames.push(value.currentAssigneeName);
                        if(averageLabel == ""){
                            averageLabel = "Average Pending Task Percent";
                            actualLabel  = "Total Pending Task Percent";
                        }
                        actualData.data.push(value.pendingTaskPercent);
                        averageData.data.push(report.averageLineOfPendingTask);
                        userList.push(value);
                    }
                }
                else{
                    if(value.pendingTaskPercent <=  report.averageLineOfPendingTask){
                        this.userNames.push(value.currentAssigneeName);
                        if(averageLabel == ""){
                            averageLabel = "Average Pending Task Percent";
                            actualLabel  = "Total Pending Task Percent";
                        }
                        actualData.data.push(value.pendingTaskPercent);
                        averageData.data.push(report.averageLineOfPendingTask);
                        userList.push(value);
                    }
                }
            }
            else if(chartType == this.completedTaskLabel){
                if(isGreaterThanReport){
                    if(value.completedTaskPercent > report.averageLineOfCompletedTask){
                        this.userNames.push(value.currentAssigneeName);
                        if(averageLabel == ""){
                            averageLabel = "Average Completed Task Percent";
                            actualLabel  = "Total Completed Task Percent";
                        }
                        actualData.data.push(value.completedTaskPercent);
                        averageData.data.push(report.averageLineOfCompletedTask);
                        userList.push(value);
                    }
                }
                else{
                    if(value.completedTaskPercent <  report.averageLineOfCompletedTask){
                        this.userNames.push(value.currentAssigneeName);
                        if(averageLabel == ""){
                            averageLabel = "Average Completed Task Percent";
                            actualLabel  = "Total Completed Task Percent";
                        }
                        actualData.data.push(value.completedTaskPercent);
                        averageData.data.push(report.averageLineOfCompletedTask);
                        userList.push(value);
                    }
                }
            }
            // if(this.chartName == this.averagePaymentLabel){
            //     if(averageLabel == ""){
            //         averageLabel = "Average Payment Collected";
            //         actualLabel  = "Payment Collcted";
            //     }
            //     actualData.data.push(value.collectedPayment);
            //     averageData.data.push(this.averagePaymentCollected);
            // }
            // else if(this.chartName == this.completedTaskLabel){
            //     if(averageLabel == ""){
            //         averageLabel = "Assigned Task";
            //         actualLabel  = "Completed Task";
            //     }
            //     actualData.data.push(value.completedTasks);
            //     averageData.data.push(value.assignedTasks);
            // }
            // else if(this.chartName == this.pendingTaskLabel){
            //     if(averageLabel == ""){
            //         averageLabel = "Assigned Task";
            //         actualLabel  = "Pending Task";
            //     }
            //     let pendingTask = value.assignedTasks - value.completedTasks;
            //     actualData.data.push(pendingTask);
            //     averageData.data.push(value.assignedTasks);    
            // }
            // else if(this.chartName == this.visitCompletionLabel){
            //     if(averageLabel == ""){
            //         averageLabel = "Assigned Visit";
            //         actualLabel  = "Total Visit";
            //     }
            //     actualData.data.push(value.completedVisits);
            //     averageData.data.push(value.assignedVisit);  
            // }
            //actualData.data.push(value.id);
        });


        this.userNames.splice(0,0,"");
        this.userNames.push("");
        if(chartType == this.pendingTaskLabel){    
            averageLabel = "Average Pending Task Percent";
            actualData.data.splice(0,0,0);
            averageData.data.splice(0,0,report.averageLineOfPendingTask);
            actualData.data.push(0);
            averageData.data.push(report.averageLineOfPendingTask);
        }
        else if(chartType == this.completedTaskLabel){
            averageLabel = "Average Completed Task Percent";
            actualData.data.splice(0,0,0);
            averageData.data.splice(0,0,report.averageLineOfCompletedTask);
            actualData.data.push(0);
            averageData.data.push(report.averageLineOfCompletedTask);
        }
        
        averageData.label = averageLabel;
        averageData.fill  = "dashed";
        averageData.type   = "line";

        actualData.label  = actualLabel;
        actualData.fill = "true";
        actualData.type = "bar";


        this.barChartData.push(averageData);
        this.barChartData.push(actualData);
        

        let overAllData:BarChartOverallData = new BarChartOverallData();
        overAllData.chartData = [];
        overAllData.names     = [];
        overAllData.chartData = this.barChartData;
        overAllData.names     = this.userNames;

        this.barCharDataChanged.next(overAllData);      
        this.sortedUserListChanged.next(userList);
    }

    // parseUserForBarChart(httpResponse:UserStats[]){
    //     this.userNames = [];
    //     this.barChartData = [];
    //     let actualData = new BarChartData();
    //     let averageData = new BarChartData();
    //     actualData.data = [];
    //     averageData.data = [];
    //     let actualLabel:string = "";
    //     let averageLabel: string = "";
    //     httpResponse.forEach(value=>{
    //         this.userNames.push(value.name);
    //         //averageData.data.push(this.bubbleAverageNumber);
    //         if(this.chartName == this.averagePaymentLabel){
    //             if(averageLabel == ""){
    //                 averageLabel = "Average Payment Collected";
    //                 actualLabel  = "Payment Collcted";
    //             }
    //             actualData.data.push(value.collectedPayment);
    //             averageData.data.push(this.averagePaymentCollected);
    //         }
    //         else if(this.chartName == this.completedTaskLabel){
    //             if(averageLabel == ""){
    //                 averageLabel = "Assigned Task";
    //                 actualLabel  = "Completed Task";
    //             }
    //             actualData.data.push(value.completedTasks);
    //             averageData.data.push(value.assignedTasks);
    //         }
    //         else if(this.chartName == this.pendingTaskLabel){
    //             if(averageLabel == ""){
    //                 averageLabel = "Assigned Task";
    //                 actualLabel  = "Pending Task";
    //             }
    //             let pendingTask = value.assignedTasks - value.completedTasks;
    //             actualData.data.push(pendingTask);
    //             averageData.data.push(value.assignedTasks);    
    //         }
    //         else if(this.chartName == this.visitCompletionLabel){
    //             if(averageLabel == ""){
    //                 averageLabel = "Assigned Visit";
    //                 actualLabel  = "Total Visit";
    //             }
    //             actualData.data.push(value.completedVisits);
    //             averageData.data.push(value.assignedVisit);  
    //         }
    //         //actualData.data.push(value.id);
    //     });

    //     actualData.label  = actualLabel;
    //     // actualData.fill = "true";
    //     actualData.type = "bar";
    //     actualData.borderWidth = 1;
        
    //     averageData.label = averageLabel;
    //     // averageData.fill  = "dashed";
    //     averageData.type   = "line";
    //     averageData.borderWidth = 3;

    //     this.barChartData.push(averageData);
    //     this.barChartData.push(actualData);
        

    //     let overAllData:BarChartOverallData = new BarChartOverallData();
    //     overAllData.chartData = [];
    //     overAllData.names     = [];
    //     overAllData.chartData = this.barChartData;
    //     overAllData.names     = this.userNames;

    //     this.barCharDataChanged.next(overAllData);
    // }


    // getUserListData(type:string){
    //     if(type == "gt"){
    //         this.getAverageUserList(this.chartName,true);
    //     }
    //     else{
    //         this.getAverageUserList(this.chartName,false);
    //     }
    // }

    initGraph(result:BubbleGraphResult){
        let bubbleChartResult:any[]=[]; 
        let aboveAverageBubble = new BarChartData();
        let belowAverageBubble = new BarChartData();
        let averageLine   = new BarChartData();

        aboveAverageBubble.data = [];
        belowAverageBubble.data = [];



        averageLine.data = [];

        let numberArray:number[]=[];

        for(let i=0;i<5;i++){
            numberArray.push(result.avgNumber);
        }

        averageLine.data = numberArray;

        averageLine.label = "Average Line";
        averageLine.type  = "line";
        averageLine.backgroundColor = "#03a9f4";

        bubbleChartResult.push(averageLine);

        this.graphResult = [];
        let graph = new Graph();
        
        this.bubbleAverageNumber = result.avgNumber;
        let data  = new Data();


        let aboveAverageData = new BubbleData();

        aboveAverageBubble.data.push(aboveAverageData);
        aboveAverageData.x = 23;
        aboveAverageData.y = result.aboveAvgCount;
        aboveAverageData.r = 15;


       
        aboveAverageBubble.backgroundColor = "#FF6384";
        aboveAverageBubble.label = "Above Average";
        aboveAverageBubble.type  = "bubble";
        aboveAverageBubble.fill  = "false";

        bubbleChartResult.push(aboveAverageBubble);

        let belowAverageData = new BubbleData();
        belowAverageBubble.data.push(belowAverageData);
        belowAverageData.x = 23;
        belowAverageData.y = -result.belowAvgCount;
        belowAverageData.r = 15;

        

        belowAverageBubble.backgroundColor = "#40ff00";
        belowAverageBubble.label = "Below Average";
        belowAverageBubble.type  = "bubble";
        belowAverageBubble.fill  = "false";

        bubbleChartResult.push(belowAverageBubble);
        
        data.name = result.aboveAvgCount.toString();
        data.r   = result.aboveAvgCount;
        graph.name = result.aboveAvgCount+").Above Average";
        data.x   = 15;
        data.y   = result.aboveAvgCount;
  
        graph.series = [];
        graph.series.push(data);
  
      
        let graph2 = new Graph();
        
        let data2 = new Data();
        data2.name = result.belowAvgCount.toString();
        data2.r    = result.belowAvgCount;
        graph2.name = result.belowAvgCount+").Below Average";
        data2.x    = 15;
        data2.y    = -result.belowAvgCount;
  
        graph2.series = [];
        graph2.series.push(data2);
  
        this.graphResult.push(graph);
        this.graphResult.push(graph2);

        //return this.graphResult;
        return bubbleChartResult;
      }

    getManagerId():number{
        let currentUser=<any>this.sessionHelper.get('username');
        let managerId=null;
        if(currentUser!=null || currentUser!=undefined){
          managerId  = currentUser.userId;
        }
        return managerId;
    }
  
    setParams(fromDate:Date,toDate:Date,params:HttpParams){
        let dfString = this.commonService.convertDateTimeLocalToGMT(true,null,fromDate);
        let dtString = this.commonService.convertDateTimeLocalToGMT(false,null,toDate);
        if(fromDate){
            params = params.append("df",dfString);
        }
        if(toDate){
            params = params.append("dt",dtString);
        }
        return params;
    }

    getParams(params:HttpParams,reportType:string,date:Date,selectedWeek:number,selectedMonth:number,selectedyear:number){
        if(reportType == DAILY){
            let fromDate = this.commonService.convertDateTimeLocalToGMT(true,null,date);
            let toDate   = this.commonService.convertDateTimeLocalToGMT(false,null,date);
            params = params.append("duedf",fromDate);
            params = params.append("duedt",toDate);
        }
        else if(reportType == WEEKLY){
            params = params.append('offset',""+this.commonService.getOffset());
            params = params.append('week',selectedWeek.toString());
            params = params.append('year',selectedyear.toString());
        }
        else if(reportType == MONTHLY){
            params = params.append('offset',""+this.commonService.getOffset());
            params = params.append('month',selectedMonth.toString());
            params = params.append('year',selectedyear.toString());
        }
        else if(reportType == YEARLY){
            params = params.append('offset',""+this.commonService.getOffset());
            params = params.append('year',selectedyear.toString());
        }
        return params;
    }

    excelDownloadAPI(reportType:string,date:Date,selectedWeek:number,selectedMonth:number,selectedYear:number){
        let httpParams = new HttpParams();
        httpParams =this.getParams(httpParams,reportType,date,selectedWeek,selectedMonth,selectedYear);
        
        httpParams = httpParams.append('size',"9999");
        httpParams = httpParams.append('page',"0");
        let managerId = this.commonService.getManagerId();
        this.httpClient.search(this._testForReportExcel+managerId,httpParams).subscribe(
            response=>{
                if(response){
                    this.covertDateToLocal(response);
                    this.onTaskRawDataChanged.next(response);
                }
            }    
        )
    }



    covertDateToLocal(response:TaskList){
        if(response){
            if(response.content && response.content.length != 0){
                response.content.forEach(
                    value=>{
                        if(!this.commonService.isNullOrUndefined(value.completedOn)){
                            value.completedOn = this.commonService.getDateTime(this.commonService.convertGMTtoLocal(value.completedOn));
                                    
                        }
                        if(!this.commonService.isNullOrUndefined(value.createdOn)){
                            value.createdOn   = this.commonService.getDateTime(this.commonService.convertGMTtoLocal(value.createdOn));
                        }
                        if(!this.commonService.isNullOrUndefined(value.dueDate)){
                            value.dueDate   = this.commonService.getDateTime(this.commonService.convertGMTtoLocal(value.dueDate));
                        }
                        if(!this.commonService.isNullOrUndefined(value.updatedOn)){
                            value.updatedOn   = this.commonService.getDateTime(this.commonService.convertGMTtoLocal(value.updatedOn));
                        }

                    }
                )
            }
        }
    }

    getCardsStats(fromDate?:Date,toDate?:Date,week?:string){
        let mId = this.getManagerId();
        if(mId){
            let params :HttpParams = new HttpParams();
            params = params.append('mId',mId.toString());
            params = this.setParams(fromDate,toDate,params);
            this.httpClient.search(this._avgOfAllStatsEndPoints,params).subscribe(
                (response:BasicData)=>{
                    if(response){
                        if(week==undefined){
                            this.basicData = response;
                            this.cardDataChanged.next(response);
                        }
                        else{
                            if(week == "THIS"){
                                this.basicData = response;
                                this.averagePaymentCollected = this.basicData.avgCollectedPayment;
                                this.cardDataChanged.next(response);
                            }
                            else{
                                this.previousWeekData = response;
                                this.previousWeekCardDataChanged.next(response);
                            }
                        }
                    }
                }
            )
        }
    }

}
 