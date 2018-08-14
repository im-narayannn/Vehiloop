import { CommonService } from '../../../../../core/services/common.service';
import { TaskOnCompletionInfo } from '../../task/task.model';
import { Subscription } from 'rxjs/Subscription';
import { BinosService } from '../../dashboard/binos/binos.service';
import { Component, OnDestroy, OnInit, ViewEncapsulation , ElementRef,ViewChild, AfterViewInit } from '@angular/core';
import {BinosReportsService  } from './binos-reports.service';
import { fuseAnimations } from '../../../../../core/animations';
import {FormControl} from '@angular/forms';
import { BasicData, Graph, Data, BubbleGraphResult, UserStats, BarChartData, BarChartOverallData } from './binos-reports.model';
import { Subscriber } from 'rxjs/Subscriber';

import { DataSource } from '@angular/cdk/collections';

import {Observable} from 'rxjs/Observable';

import { ScrollToService } from 'ng2-scroll-to-el';


@Component({
    selector     : 'binos-reports-compoent',
    templateUrl  : './binos-reports.component.html',
    styleUrls    : ['./binos-reports.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations   : fuseAnimations
})
export class BinosReportsComponents  implements OnInit, OnDestroy, AfterViewInit
{

  private options = {
    scales: {
      yAxes: [{
        ticks: {
          beginAtZero: true
          }
      }]
    },
    scaleShowVerticalLines: false,
    responsive: true
  };

  public chartOptions:any = {
    
  };

    public color:Array<any> = [
    { // teal
      backgroundColor: 'rgba(115, 221, 137, 0)',
      borderColor: 'rgba(255, 46, 46, 1)',
      HoverBackgroundColor: 'rgba(36, 148, 58, 0.77)',
      HoverBorderColor: 'rgba(36, 148, 58, 0.77)'
    },
    { // deep purple
      backgroundColor: 'rgba(49, 46, 255, 1)',
      borderColor: '#673AB7',
      pointBackgroundColor: '#673AB7',
      pointBorderColor: '#673AB7',
      pointHoverBackgroundColor: '#673AB7',
      pointHoverBorderColor: '#673AB7'
    }
    ];


   // private datasets:BarChartData[]=[];
  private datasets :any[] = [
    
    {
      label: "Average",
      data: [50, 50,50,50,50],
      type: "line",
      fill: "false",
      backgroundColor:'#FF6384',
    },
    {
      label: "Above Average",
      data:[
        {x:76,y:34,r:30}
      ],
      type: "bubble",
      fill: "true",
      backgroundColor:'#FF6384',
     // hoverBackgroundColor:'#FF6388'
    },
    {
      label: "Below Average",
      data:[
        {x: 65,y:76,r:30}
      ],
      type: "bubble",
      fill: "true",
      backgroundColor:'#40ff00',
      //hoverBackgroundColor:'#FF6388'
      //hoverBackgroundColor:'#AA6388'
    }
  ];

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
    previousWeekDataChanged : Subscription;
    bubbleChartDataChange   : Subscription;
    sortedUserListChanged   : Subscription;
    barChartDataChanged      : Subscription;
    
    dataSource: FilesDataSource | null;
    displayedColumns = ['id', 'image', 'name', 'data'];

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

        public barChartOptions:any = {
          scaleShowVerticalLines: false,
          responsive: true
        };
        public barChartLabels:string[] = ['2006', '2007', '2008', '2009', '2010', '2011', '2012'];
        public barChartType:string = 'bar';
        public barChartLegend:boolean = true;
       
        

        public barChartData:BarChartData[] =[];
       
        

    constructor(private binosReportsService: BinosReportsService, 
                private scrollService:ScrollToService,
                private commonService:CommonService)
    {
       this.changeAverage = new FormControl();
    }

    ngOnInit()
    {
      this.lsSelected = "primary";
      this.bubbleChartTitle = "Average Stopping Hrs.";
      this.dataSource = new FilesDataSource(this.binosReportsService);
      this.cardDataChanged = this.binosReportsService.cardDataChanged.subscribe(
        (response:BasicData)=>{
          this.basicData = response;
        }
      );
      this.bubbleChartDataChange = this.binosReportsService.bubbleChartDataChanged.subscribe(
        (response:any[])=>{
          if(response.length != 0){
            this.datasets = response;
          }
          
        }
      );

      this.barChartDataChanged  = this.binosReportsService.barCharDataChanged.subscribe(
        (response:BarChartOverallData)=>{
          if(response.names != undefined){
            this.barChartLabels = response.names;
            this.barChartData   = response.chartData;
            this.isbarChartHasData = true;
          }
        }
      )

      this.previousWeekDataChanged = this.binosReportsService.previousWeekCardDataChanged.subscribe(
        (response:BasicData)=>{
          this.previousWeekData = response;
        }
      )

      this.sortedUserListChanged = this.binosReportsService.sortedUserListChanged.subscribe(
        (response:UserStats[])=>{

        }
      )

      this.changeAverage.valueChanges.debounceTime(300).distinctUntilChanged().subscribe(
        value=>{
             this.binosReportsService.getBubbleChartData(this.fromDate,this.toDate,this.bubbleChartTitle,value);
        }
      )
      this.initInitialValues();
      //this.initGraph();
    }


    chartClicked(event:any){
      console.log(event);
    }  

    onBubbleClick(data:any){
      if(data.series==undefined){
        let avg:string = data;
        let dynamicValue:number = +avg.split(")")[0];
        if(avg.endsWith("Above Average")){
          this.binosReportsService.getAverageTimeUserList(this.bubbleChartTitle,dynamicValue);
        }
        else{
          this.binosReportsService.getAverageTimeUserList(this.bubbleChartTitle,null,dynamicValue);
        }
      }
      else{
        let avg:string = data.series;
        if(avg.endsWith("Above Average")){
          this.binosReportsService.getAverageTimeUserList(this.bubbleChartTitle,data.value);
        }
        else{
          this.binosReportsService.getAverageTimeUserList(this.bubbleChartTitle,null,data.value);
        }
      }
      console.log(data);
    }
    ngAfterViewInit(){
      this.childInitialized = true;
    }


    getUserList(value:string){
      if(value == "gt"){
        this.binosReportsService.getUserListData("gt");
        this.gtSelected ="primary";
        this.lsSelected = "white";
      }
      else{
        this.binosReportsService.getUserListData("ls");
        this.gtSelected = "white";
        this.lsSelected = "primary";
      }
    }

    getBubbleChartData(){
      this.isbarChartHasData = false;
      let userStats:UserStats[] = new Array<UserStats>();
      this.binosReportsService.sortedUserListChanged.next(userStats);
      this.legendTitle      = this.bubbleChartTitle;
      this.binosReportsService.getBubbleChartData(this.fromDate,this.toDate,this.bubbleChartTitle);
      this.gtSelected = "white";
      this.lsSelected = "primary";
    }

    averageKmTravelledBubble(){
      this.bubbleChartTitle = "Average Kilometers Travelled";
      this.getBubbleChartData();
    }

    avgMovingHrsBubble(){
      this.bubbleChartTitle = "Average Moving Hrs.";
      this.getBubbleChartData();
    }

    avgStationaryHrsBubble(){
      this.bubbleChartTitle = "Average Stationary Hrs.";
      this.getBubbleChartData();
    }
    avgTotalStopsBubble(){
      this.bubbleChartTitle = "Average Total Stops";
      this.getBubbleChartData();
    }

    avgStoppingTimeBubble(){
      this.bubbleChartTitle = "Average Stopping Hrs.";
      this.getBubbleChartData();
    }

    avgOutletCoveredBubble(){
      this.bubbleChartTitle = "Outlet Covered";
      this.getBubbleChartData();
    }

    scroll() {
      // if(this.childInitialized)
      // {
      //   this.scrollService.scrollTo(this.dataTable.nativeElement);
      // }
    }

    reset(){
      this.binosReportsService.getInitialStats();
    }

    search(){
      this.binosReportsService.getAllStatsAvg(this.fromDate,this.toDate);
    }

    initInitialValues(){
      let date = new Date();
      date.setDate(date.getDate()-1);
      this.maxDate  = date;
      this.fromDate  = new Date(this.commonService.getPreviousDays(7));
      this.toDate  = new Date(this.commonService.getPreviousDays(1));
    }

    convertMetersToKM(meters:number){
      return (meters/1000).toFixed(2);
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
      if(this.cardDataChanged){
        this.cardDataChanged.unsubscribe();
      }
      if(this.bubbleChartDataChange){
        this.bubbleChartDataChange.unsubscribe()
      }
      if(this.barChartDataChanged){
        this.barChartDataChanged.unsubscribe();
      }
      if(this.previousWeekDataChanged){
        this.previousWeekDataChanged.unsubscribe();
      }
      if(this.sortedUserListChanged){
        this.sortedUserListChanged.unsubscribe();
      }
    }

}

export class FilesDataSource extends DataSource<any>
{
    constructor(private binosReportService:BinosReportsService)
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
