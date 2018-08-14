import { TaskList } from './../../todo/todo.model';
import { HttpRestClientService } from './../../../../../core/security/http-client.service';
import { ExcelDownloadService } from '../../../../../core/services/excel-upload.service';
import { CommonService } from '../../../../../core/services/common.service';
import { TaskOnCompletionInfo } from '../../task/task.model';
import { Subscription } from 'rxjs/Subscription';
import { BinosService } from '../../dashboard/binos/binos.service';
import { Component, OnDestroy, OnInit, ViewEncapsulation, ElementRef, ViewChild, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import {TaskReportsService  } from './task-reports.service';
import { fuseAnimations } from '../../../../../core/animations';
import {FormControl} from '@angular/forms';
import { BasicData, Graph, Data, BubbleGraphResult, UserStats, BarChartData, BarChartOverallData, NewReport, AllBarCharData, AssigneeTaskReport, DAILY, WEEKLY, MONTHLY, YEARLY } from './task-reports.model';
import { Subscriber } from 'rxjs/Subscriber';

import { DataSource } from '@angular/cdk/collections';

import {Observable} from 'rxjs/Observable';

import { ScrollToService } from 'ng2-scroll-to-el';


@Component({
    selector     : 'task-reports-compoent',
    templateUrl  : './task-reports.component.html',
    styleUrls    : ['./task-reports.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations   : fuseAnimations
})
export class TaskReportsComponents  implements OnInit, OnDestroy, AfterViewInit
{


  completedTaskLabel = "Completed Task Percentage"
  pendingTaskLabel   = "Pending Task Percentage"
  visitCompletionLabel = "Visit Completion Percentage";
  averagePaymentLabel = "Average Payment Collected";

  reportTypes:string[] = [DAILY,WEEKLY,MONTHLY,YEARLY];
  selectedReportType:string =null;

  selectedDate:Date;

  reports:NewReport = new NewReport();

  selectedChartType:string;

  taskReportData:TaskList;

  daily = DAILY;
  weekly = WEEKLY;
  monthly = MONTHLY;
  yearly = YEARLY;

  options = {
    scales: {
      yAxes: [{
        ticks: {
          beginAtZero: true
          }
      }]
    },
    scaleShowVerticalLines: false,
    responsive: true,
    tooltips: {
      mode: 'label'
    }
  };

  public chartOptions:any = {
    
  };

    // public color:Array<any> = [
    // { // teal
    //   backgroundColor: 'rgba(115, 221, 137, 0)',
    //   borderColor: 'rgba(255, 46, 46, 1)',
    //   HoverBackgroundColor: 'rgba(36, 148, 58, 0.77)',
    //   HoverBorderColor: 'rgba(36, 148, 58, 0.77)'
    // },
    // { // deep purple
    //   backgroundColor: 'rgba(49, 46, 255, 1)',
    //   borderColor: '#673AB7',
    //   pointBackgroundColor: '#673AB7',
    //   pointBorderColor: '#673AB7',
    //   pointHoverBackgroundColor: '#673AB7',
    //   pointHoverBorderColor: '#673AB7'
    // }
    // ];


     private datasets:any[]=[];
  // private datasets :any[] = [
    
  //   {
  //     label: "Average",
  //     data: [50, 50,50,50,50],
  //     type: "line",
  //     fill: "false",
  //     backgroundColor:'#FF6384',
  //   },
  //   {
  //     label: "Above Average",
  //     data:[
  //       {x:76,y:34,r:30}
  //     ],
  //     type: "bubble",
  //     fill: "true",
  //     backgroundColor:'#FF6384',
  //    // hoverBackgroundColor:'#FF6388'
  //   },
  //   {
  //     label: "Below Average",
  //     data:[
  //       {x: 65,y:76,r:30}
  //     ],
  //     type: "bubble",
  //     fill: "true",
  //     backgroundColor:'#40ff00',
  //     //hoverBackgroundColor:'#FF6388'
  //     //hoverBackgroundColor:'#AA6388'
  //   }
  // ];

   labels = ['Average', 'Line', 'Of', 'User', 'Data'];

    projects: any[];
    selectedProject: any;

    gtSelected:string="white";
    lsSelected:string="white";

    basicData         :BasicData  = new BasicData();
    previousWeekData  :BasicData  = new BasicData();

    isbarChartHasData = false;

    bubbleChartTitle:string = "";

    @ViewChild('dataTable') dataTable: ElementRef;

    cardDataChanged         : Subscription;
    bubbleChartDataChange   : Subscription;
    sortedUserListChanged   : Subscription;
    barChartDataChanged     : Subscription;
    onReportsChanged        : Subscription;
    onTaskRawDataChanged    : Subscription;
    
    dataSource: FilesDataSource | null;
    displayedColumns = ['image', 'name', 'assignedTasks','completedTasks','assignedVisit','completedVisits'];

    changeAverage:FormControl;
    childInitialized:boolean=false;

    graphResult:Graph[]= new Array<Graph>();

    fromDate:Date;
    toDate  :Date;

    maxDate :Date;

      colorScheme = {
        //domain: ['#5AA454', '#A10A28', '#C7B42C', '#AAAAAA']
        //domain: ['#42BFF7', '#C6ECFD', '#C7B42C', '#AAAAAA']
        domain: ['#f44336', '#9c27b0', '#03a9f4', '#e91e63']
      };

        showXAxis = true;
        showYAxis = true;
        gradient = false;
        showLegend = true;
        legendTitle = "Averge Stopping Time";
        showXAxisLabel = true;
        xAxisLabel = 'Country';
        showYAxisLabel = true;
        yAxisLabel = 'Population';
        minimumRadius = 30;
        maxRadius  = 30;

        

        barChartOptions:any = {
          scaleShowVerticalLines: false,
          responsive: true
        };
        barChartLabels:string[] = [];
        barChartType:string = 'bar';
        barChartLegend:boolean = true;
       
        

        barChartData:BarChartData[] =[];

        years:number[];
        weeks:number[];
        months:number[];

        selectedMonth:number;

        selectedYear:number;
        selectedWeek:number;
       
        showAveragePaymentCollected = false;
        cardFlipEnabled = false;

        userStatsData:AssigneeTaskReport[]=[];

        chartData:AllBarCharData;

        taskReportDownloadURL = "http://35.231.29.251:8765/api/accounts/user/downloadTaskCSVTemplateFile";
        

    constructor(private taskReportsService: TaskReportsService, 
                private scrollService:ScrollToService,
                private commonService:CommonService,
                private excelDownloadService:ExcelDownloadService,
                private changeDetection:ChangeDetectorRef,
                private responseMessage:HttpRestClientService,
                private restClient:HttpRestClientService)
    {
       this.changeAverage = new FormControl();
    }

    ngOnInit()
    {
      this.initInitialValues();
      this.barChartDataChanged  = this.taskReportsService.barCharDataChanged.subscribe(
        (response:any)=>{
          if(response.names != undefined){
            if(response.names.length>0){
              this.initChartValues();
              this.barChartLabels = response.names;
              this.barChartData   = response.chartData;
              this.isbarChartHasData = true;
              this.changeDetection.detectChanges();
            }
            else{
              this.responseMessage.showMessage(" No record found of that date.");
              this.initChartValues();
            }
          }
          else{
            this.initChartValues();
            this.responseMessage.showMessage(" No record found of that date.");
          }
        }
      )

      this.sortedUserListChanged = this.taskReportsService.sortedUserListChanged.subscribe(
        (response:AssigneeTaskReport[])=>{
          if(response.length>0){
            this.userStatsData = response;
          }
        }
      );

      this.onTaskRawDataChanged = this.taskReportsService.onTaskRawDataChanged.subscribe(
        response=>{
          this.taskReportData = response;
          this.downloadExcelFile();
        }
      )

      this.onReportsChanged  = this.taskReportsService.onReportsChanged.subscribe(
        response=>{
          this.reports = response;
          this.getUserChartAndList('ls');
        }
      )

      // this.changeAverage.valueChanges.debounceTime(300).distinctUntilChanged().subscribe(
      //   value=>{
      //        this.taskReportsService.getBubbleChartData(this.fromDate,this.toDate,this.bubbleChartTitle,value);
      //   }
      // )
      
      //this.initGraph();
    }
    // downloadTempExcelFile(){
    //   this.taskReportsService.downloadTaskSampleFile();
    // }

    downloadExcelFileButtonTest(){
      this.taskReportsService.excelDownloadAPI(this.selectedReportType,this.selectedDate,this.selectedWeek,this.selectedMonth,this.selectedYear);
    }

    downloadExcelFile(){
      if(this.taskReportData){
        if(this.taskReportData.content.length>0){
          this.excelDownloadService.exportAsExcelFile(this.taskReportData.content,"UserStats");
        }
        else{
          this.restClient.showMessage("No data available of selected Date or Range.");
        }
      }
      else{
        this.restClient.showMessage("No data available of selected Date or Range.");
      }
    }

    setYearsAndWeeks(){
      this.years=[];
      this.weeks=[];
      this.months= [];
      let date = new Date();
      let year:number =date.getFullYear();
      for(let i=1;i<=12;i++){
        this.months.push(i);
      }
      for(let i=0;i<5;i++){
        this.years.push((year-i));
      }
      for(let i=1;i<=54;i++){
        this.weeks.push(i);
      }

    }

    onClickRow(data:UserStats){
      console.log(data);
    }


    // onBubbleClick(data:any){
    //   if(data.series==undefined){
    //     let avg:string = data;
    //     let dynamicValue:number = +avg.split(")")[0];
    //     if(avg.endsWith("Above Average")){
    //       this.taskReportsService.getAverageUserList(this.bubbleChartTitle,dynamicValue);
    //     }
    //     else{
    //       this.taskReportsService.getAverageUserList(this.bubbleChartTitle,null,dynamicValue);
    //     }
    //   }
    //   else{
    //     let avg:string = data.series;
    //     if(avg.endsWith("Above Average")){
    //       this.taskReportsService.getAverageUserList(this.bubbleChartTitle,data.value);
    //     }
    //     else{
    //       this.taskReportsService.getAverageUserList(this.bubbleChartTitle,null,data.value);
    //     }
    //   }
    //   console.log(data);
    // }
    ngAfterViewInit(){
      this.childInitialized = true;
    }

    initChartValues(){
      this.isbarChartHasData = false;
      this.barChartLabels = this.barChartLabels.slice();
      this.barChartData  = this.barChartData.slice();
      this.changeDetection.detectChanges(); 
    }

    getUserChartAndList(value:string){
      this.initChartValues();
      
      if(value == "gt"){
        if(this.reports){
          this.taskReportsService.getChartDatafromRawReport(this.reports,this.selectedChartType,true);
        }
        
        //this.taskReportsService.getUserListData("gt");
        this.gtSelected ="primary";
        this.lsSelected = "white";
      }
      else{
        if(this.reports){
          this.taskReportsService.getChartDatafromRawReport(this.reports,this.selectedChartType,false);
        }
        
        //this.taskReportsService.getUserListData("ls");
        this.gtSelected = "white";
        this.lsSelected = "primary";
      }
    }


    chartClick(label:string){
      this.initChartValues();
      //this.taskReportsService.sortedUserListChanged.next(userStats);
      //this.legendTitle      = this.bubbleChartTitle;
      this.gtSelected = "white";
      this.lsSelected = "primary";
      //this.selectedChartType = label;
      if(this.reports){
        this.taskReportsService.getChartDatafromRawReport(this.reports,this.selectedChartType,false);
      }
      
      //this.taskReportsService.getAverageUserList(label,false,this.fromDate,this.toDate);    
    }
    scroll() {
      // if(this.childInitialized)
      // {
      //   this.scrollService.scrollTo(this.dataTable.nativeElement);
      // }
    }

    // reset(){
    //   this.taskReportsService.getInitialStats();
    // }

    // search(){
    //   this.taskReportsService.getAllStatsAvg(this.fromDate,this.toDate);
    // }

    initInitialValues(){
      this.setYearsAndWeeks();
      this.lsSelected = "primary";
      this.dataSource = new FilesDataSource(this.taskReportsService);
      let date = new Date();
      date.setDate(date.getDate()-1);
      this.maxDate  = date;
      this.fromDate  = new Date(this.commonService.getPreviousDays(7));
      this.toDate  = new Date(this.commonService.getPreviousDays(1));
      this.selectedReportType = this.daily;
      this.selectedDate = date;
      this.selectedChartType = this.completedTaskLabel;
    }

    convertMetersToKM(meters:number){
      return (meters/1000).toFixed(2);
    }

    onWeekChanged(){
      if(this.selectedWeek){
        this.taskReportsService.getWeeklyReports(this.selectedWeek,this.selectedYear);
      }
    }
    onMonthChanged(){
      if(this.selectedMonth){ 
        this.taskReportsService.getMonthlyReports(this.selectedMonth,this.selectedYear);
      }
    }

    onDateChanged(){
      if(this.selectedDate){
        this.taskReportsService.getDateWiseReports(this.selectedDate);
      }
    }

    getDataOfYearlyReport(){
      if(this.selectedReportType == this.yearly){
        this.taskReportsService.getYearlyReports(this.selectedYear)
      }
    }

    convertFlotToFixedPrecision(num:number,precision?:number){
      let data :string = "";
      if(num != undefined || num != null){
        if(precision==undefined){
          data = num.toFixed(2);;
        }
        else{
          data = num.toFixed(precision);
        }
      }
      return data;
    }

    ngOnDestroy()
    {

      if(this.barChartDataChanged){
        this.barChartDataChanged.unsubscribe();
      }
      if(this.sortedUserListChanged){
        this.sortedUserListChanged.unsubscribe();
      }
      this.onReportsChanged.unsubscribe();

      this.onTaskRawDataChanged.unsubscribe();
    }

}

export class FilesDataSource extends DataSource<any>
{
    constructor(private binosReportService:TaskReportsService)
    {
        super();
    }

    /** Connect function called by the table to retrieve one stream containing the data to render. */
    connect(): Observable<any[]>
    {
        return this.binosReportService.sortedUserListChanged
    }

    disconnect()
    {
    }
}