import { CommonSearchService } from '../../../../../core/services/commonsearch.service';
import { CommonService } from '../../../../../core/services/common.service';
import { BasicData, UserStats, BarChartData, BarChartOverallData, BubbleData, BarChartDataNumber, BarChartDataObject } from './binos-reports.model';
import { HttpRestClientService } from '../../../../../core/security/http-client.service';
import { SessionHelperService } from '../../../../../core/security/session-helper.service';
import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs/Observable';
import { HttpClient, HttpClientModule, HttpParams, HttpResponse } from '@angular/common/http';
import { BehaviorSubject } from  "rxjs/BehaviorSubject";

import { DatePipe } from '@angular/common';
import {BubbleGraphResult , Graph, Data}  from './binos-reports.model';

@Injectable()
export class BinosReportsService implements Resolve<any>
{
    projects: any[];
    widgets: any[];
    userNames:string[];
    chartName:string = "";
    barChartData :BarChartData[] = new Array<BarChartData>();

    bubbleAverageNumber:number;

    bubbleKMTravelledTitle = "Average Kilometers Travelled";
    bubbleMovingHrsChartTitle = "Average Moving Hrs.";
    bubbleStationaryChartTitle = "Average Stationary Hrs.";
    bubbleTotalStopsChartTitle = "Average Total Stops";
    bubbleStoppingTimeChartTitle = "Average Stopping Hrs.";
    bubbleOutletCoveredChartTitle = "Outlet Covered";


    basicData :BasicData = new BasicData();
    previousWeekData :BasicData = new BasicData();

    graphResult:Graph[]= new Array<Graph>();
    
    cardDataChanged :  BehaviorSubject<any> = new BehaviorSubject([]);
    previousWeekCardDataChanged :  BehaviorSubject<any> = new BehaviorSubject([]);
    bubbleChartDataChanged :  BehaviorSubject<any> = new BehaviorSubject([]);
    sortedUserListChanged :  BehaviorSubject<any> = new BehaviorSubject([]);

    barCharDataChanged :  BehaviorSubject<any> = new BehaviorSubject([]);

    _avgOfAllStatsEndPoints  = "reports/binos/users";
    
    _averageStoppingTimeGraphData            = "reports/binos/avgStoppingTime/graph";//?mId=99";
    _averageOutletCoveredGraphData           = "reports/binos/avgCoveredOutlets/graph";
    _averageDistanceGraphData                = "reports/binos/avgDistance/graph";
    _averageIndiviualStoppingTimeGraphData   = "reports/binos/avgIndivualStoppingTime/graph";
    _averageMovingHoursGraphData             = "reports/binos/avgMovingHours/graph";
    _averageStationaryHrsGraphData           = "reports/binos/avgStationaryHours/graph";
    _averageStopCountGraphData               = "reports/binos/avgStopCount/graph";
    
    _userListStoppingTime       = "reports/users/avg/line/stoppingHours";//?mid=99&gt=66"
    _userListdistanceTravelled  = "reports/users/avg/line/distanceTravelled";
    _userListOutletCovered      = "reports/users/avg/line/outletsCovered";
    _userListStationaryHours    = "reports/users/avg/line/stationaryHours";
    _userListStoppingCount      = "reports/users/avg/line/stopsCount";
    _userListMovingHours        = "reports/users/avg/line/movingHours";
 
    constructor(
        private sessionHelper  : SessionHelperService,
        private httpClient : HttpRestClientService,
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

        this.getInitialStats();
    }

    getInitialStats(){

        let fromDate = this.commonService.getPreviousDays(7);
        let toDate   = this.commonService.getPreviousDays(1);

        let previousWeekFrom = this.commonService.getPreviousDays(14);
        let previousToDate  = this.commonService.getPreviousDays(8);

        this.getCardsStats(fromDate,toDate,"THIS");
        this.getCardsStats(previousWeekFrom,previousToDate,"PREVIOUS");
        
        this.getBubbleChartData();
    }

    getAllStatsAvg(fromDate?:Date,toDate?:Date){
        this.getCardsStats(fromDate,toDate);
        this.getBubbleChartData(fromDate,toDate);
        this.previousWeekCardDataChanged.next(new BasicData());
    }

    getUserListApi(chartTitle:string){
        let api = ""
        if(chartTitle == undefined || chartTitle == null){
            api = this._userListStoppingTime;
        }
        else if( chartTitle == this.bubbleKMTravelledTitle){
            api = this._userListdistanceTravelled;
        }
        else if(chartTitle == this.bubbleMovingHrsChartTitle){
             api = this._userListMovingHours;
        }
        else if(chartTitle == this.bubbleOutletCoveredChartTitle){
            api = this._userListOutletCovered;
        }
        else if(chartTitle == this.bubbleStationaryChartTitle){
            api = this._userListStationaryHours;
        }
        else if(chartTitle == this.bubbleStoppingTimeChartTitle){
            api = this._userListStoppingTime;
        }
        else if(chartTitle == this.bubbleTotalStopsChartTitle){
            api = this._userListStoppingCount;
        }
        return api;     
    }

    getAverageTimeUserList(chartTitle:string,gt?:number,ls?:number){
        let mId = this.getManagerId();
        if(mId){
            let params = new HttpParams();
            params = params.append('mid',mId.toString());
            if(gt){
                params = params.append('gt',gt.toString());
            }
            else{
                params = params.append('ls',ls.toString());
            }
            let api=this.getUserListApi(chartTitle);
            this.httpClient.search(api,params).subscribe(
                httpResponse=>{
                    if(httpResponse){
                        this.parseUserForBarChart(httpResponse);
                        this.sortedUserListChanged.next(httpResponse);
                    }
                },
                error=>{
                    this.httpClient.showMessage("Something went wrong. Please try later");
                }
            )
        }
    }

    parseUserForBarChart(httpResponse:UserStats[]){
        this.userNames = [];
        this.barChartData = [];
        let actualData = new BarChartData();
        let averageData = new BarChartData();
        actualData.data = [];
        averageData.data = [];
        let actualLabel:string = "";
        let averageLabel: string = "";
        httpResponse.forEach(value=>{
            this.userNames.push(value.name);
            //averageData.data.push(this.bubbleAverageNumber);
            if(value.assignedOutlets != null && value.assignedOutlets != undefined){
                if(averageLabel == ""){
                    averageLabel = "Assigned Outlets";
                    actualLabel  = "Covered Outlets";
                }
                actualData.data.push(value.coveredOutlets);
                averageData.data.push(value.assignedOutlets);
            }
            else if(value.avgDistanceTravelled !=null && value.avgDistanceTravelled != undefined){
                if(averageLabel == ""){
                    averageLabel = "Average Distance Travelled";
                    actualLabel  = "Actual Travelled";
                }
                actualData.data.push(value.avgDistanceTravelled);
                averageData.data.push(this.bubbleAverageNumber);
            }
            else if(value.movingHours != null && value.movingHours != undefined){
                if(averageLabel == ""){
                    averageLabel = "Average Moving Hrs";
                    actualLabel  = "Actual Moving Hrs";
                }
                actualData.data.push(value.movingHours);
                averageData.data.push(this.bubbleAverageNumber);    
            }
            else if(value.avgTime!=null && value.avgTime != undefined){
                if(averageLabel == ""){
                    averageLabel = "Average Stopping Hrs";
                    actualLabel  = "Actual Stopping Hrs";
                }
                actualData.data.push(value.avgTime);
                averageData.data.push(this.bubbleAverageNumber);  
            }
            else if(value.stationaryHours !=null && value.stationaryHours != undefined){
                if(averageLabel == ""){
                    averageLabel = "Average Stationary Hrs";
                    actualLabel  = "Actual Stationary Hrs";
                }
                actualData.data.push(value.stationaryHours);
                averageData.data.push(this.bubbleAverageNumber);
            }
            else if(value.totalStops != null && value.totalStops != undefined){
                if(averageLabel == ""){
                    averageLabel = "Average Stops";
                    actualLabel  = "Actual Stops";
                }
                actualData.data.push(value.totalStops);
                averageData.data.push(this.bubbleAverageNumber);
            }
            //actualData.data.push(value.id);
        });
        
        averageData.label = averageLabel;
        averageData.fill  = "false";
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
    }

    setAPIToHit(chartTitle:string):string{
        let api = ""
        if(chartTitle == null || chartTitle == undefined){
            api = this._averageStoppingTimeGraphData;
            this.chartName = this.bubbleStoppingTimeChartTitle;
        }
        else if( chartTitle == this.bubbleKMTravelledTitle){
            api = this._averageDistanceGraphData;
        }
        else if(chartTitle == this.bubbleMovingHrsChartTitle){
            api = this._averageMovingHoursGraphData;
        }
        else if(chartTitle == this.bubbleOutletCoveredChartTitle){
            api = this._averageOutletCoveredGraphData;
        }
        else if(chartTitle == this.bubbleStationaryChartTitle){
            api = this._averageStationaryHrsGraphData;
        }
        else if(chartTitle == this.bubbleStoppingTimeChartTitle){
            api = this._averageStoppingTimeGraphData;
        }
        else if(chartTitle == this.bubbleTotalStopsChartTitle){
            api = this._averageStopCountGraphData;
        }
        return api;
    }

    getBubbleChartData(fromDate?:Date,toDate?:Date,chartTitle?:string,avg?:number){
        let mId = this.getManagerId();
        if(mId){
            let params :HttpParams = new HttpParams();
            params = params.append('mId',mId.toString());
            if(avg){
                params = params.append("avg",avg.toString());
            }
            params = this.setParams(fromDate,toDate,params);
            let api = this.setAPIToHit(chartTitle);
            this.httpClient.search(api,params).subscribe(
                (httpResponse:BubbleGraphResult) =>{
                    if(httpResponse){
                        this.parseBubbleChartData(httpResponse,chartTitle);        
                    }
                },
                error=>{
                    this.httpClient.showMessage("Something went wrong. Please try later.");
                }
            )
        }
    }

    getUserListData(type:string){
        if(type == "gt"){
            this.getAverageTimeUserList(this.chartName,this.bubbleAverageNumber,null);
        }
        else{
            this.getAverageTimeUserList(this.chartName,null,this.bubbleAverageNumber);
        }
    }

    parseBubbleChartData(result:BubbleGraphResult,chartTitle?:string){
        //this.graphResult = this.initGraph(result);
        this.bubbleAverageNumber = result.avgNumber;
        if(chartTitle != null && chartTitle != undefined){
            this.chartName  = chartTitle;
        }
        this.getAverageTimeUserList(chartTitle,null,this.bubbleAverageNumber);

        let bubbleChartResult:any = this.initGraph(result);
        this.bubbleChartDataChanged.next(bubbleChartResult);
    }

    datasets = [
    
        {
          label: "Average",
          data: [50, 50,50,50,50],
          type: "line",
          fill: "false"
        },
        {
          label: "Above Average",
          data:[
            {x:76,y:34,r:30}
          ],
          type: "bubble",
          backgroundColor:'#FF6384',
         // hoverBackgroundColor:'#FF6388'
        },
        {
          label: "Below Average",
          data:[
            {x: 65,y:76,r:30}
          ],
          type: "bubble",
          backgroundColor:'#40ff00',
          //hoverBackgroundColor:'#AA6388'
        }
      ];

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
 