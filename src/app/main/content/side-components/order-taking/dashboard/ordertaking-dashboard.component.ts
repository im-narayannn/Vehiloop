import { OrderList, Order } from '../orders/order-taking.model';
import { Item } from './ordertaking-dashboard.model';
import { Subscription } from 'rxjs/Subscription';
import { Day, SecondCardAndChartData, FourthCardData, ChartData, TopCategories } from './ordertaking-dashboard.model';
import { CommonService } from '../../../../../core/services/common.service';
import { Component, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { OrderTakingDashboardService, TODAY, YESTERDAY, APPROVED, ONHOLD, REJECTED, DAYS, VALUE, VOLUME, THISWEEK, LASTWEEK, TWOWEEKAGO, ITEM, CATEGORY } from './ordertaking-dashboard.service';
import { fuseAnimations } from '../../../../../core/animations';
import { FirstAndThirdCardData } from './ordertaking-dashboard.model';




@Component({
    selector     : 'odertaking-dashboard',
    templateUrl  : './ordertaking-dashboard.component.html',
    styleUrls    : ['./ordertaking-dashboard.component.scss'],
    encapsulation: ViewEncapsulation.None,
    animations   : fuseAnimations
})
export class OrderTakingDashboardComponent implements OnInit, OnDestroy
{
    projects: any[];
    selectedProject: any;

    widgets: any;
    widget5: any = {};
    widget6: any = {};
    widget7: any = {};

    days:any = [TODAY,YESTERDAY];
    statusType:any = [APPROVED,ONHOLD,REJECTED];


    weekType:any = [THISWEEK,LASTWEEK,TWOWEEKAGO];

    

    selectedTimePeriodForChart:string;

    chartType = [VALUE,VOLUME];

    barChartData:ChartData[]=[];
   
    orders:Order[] = [];
    selectedOrderListDay:string;

    isDataInChart:boolean;

    selectedChartType:string;
    selectedDayForApprovedOutlet:string="";
    selectedTypeForStatusValue:string="";

    selectedDayForApprovedOutletValue:string;
    selectedDayForAverageOrderValue:string;

    onFirstAndThirdCardsDataChanged:Subscription;
    onSecondCardDataChanged:Subscription;
    onFourthCardDataChanged:Subscription;
    onChartDataChanged:Subscription;
    onPieChartChanged:Subscription;
    onTopTenOrderChanged:Subscription;

    approvedOrderValue:string;
    totalOrderValue:string;

    approvedOrderValueAverage:string;
    totalOrderValueAverage:string;


    pieChartType = [ITEM,CATEGORY];

    topFiveSum:number;
    totalSum:number;

    pieChartProductQuantity = [VOLUME,VALUE];

    pieChartData:ChartData[]=[];

    selectedProductType:string;
    selectedProductQuantity:string;
    selectedWeekOfProductSale:string;

    pieChartAllData:TopCategories = new TopCategories();

  
    secondCardData:SecondCardAndChartData[]=[];
    firstAndThirdCarddata:FirstAndThirdCardData[]=[];
    fourthCardData:FourthCardData[]=[];
    chartData:SecondCardAndChartData[]=[];

    approvedOutletDataTotal:string;
    approvedOutletDataApproved:string;

    statusCountToday:string;
    statusCountYesterDay:string;

    outletValueApproved:string;
    outletValueTotal:string;

    approvedOutletCard:FirstAndThirdCardData[];
    statusViseOutletCountCard:FirstAndThirdCardData[];

    constructor(private orderDashboardService: OrderTakingDashboardService, private commonService:CommonService)
    {


        /**
         * Widget 5
         */
        this.widget5 = {
            currentRange  : 'TW',
            xAxis         : true,
            yAxis         : true,
            gradient      : false,
            legend        : false,
            showXAxisLabel: false,
            xAxisLabel    : 'Days',
            showYAxisLabel: false,
            showDataLabel : true,
            yAxisLabel    : 'Isues',
            scheme        : {
                domain: ['#42BFF7', '#C6ECFD', '#C7B42C', '#AAAAAA']
            },
            onSelect      : (ev) => {
                console.log(ev);
            }
        };

        /**
         * Widget 6
         */
        this.widget6 = {
            currentRange : 'TW',
            legend       : false,
            explodeSlices: false,
            labels       : true,
            doughnut     : true,
            gradient     : false,
            scheme       : {
                domain: ['#f44336', '#B80C0C', '#F52499', '#18E967','#A742F7','#4418E9']
            },
            onSelect     : (ev) => {
                console.log(ev);
            }
        };

        /**
         * Widget 7
         */
        this.widget7 = {
            currentRange: 'T'
        };

    }

    ngOnInit()
    {
        this.initDays();
        this.onFirstAndThirdCardsDataChanged = this.orderDashboardService.onFirstAndThirdCardsDataChanged.subscribe(
            (value:FirstAndThirdCardData[])=>{
                if(value.length>0){
                    this.firstAndThirdCarddata = value;
                    this.onChangeFirstCardData();
                    this.onChangeThirdCard();
                }
            }
        );

        this.onSecondCardDataChanged  = this.orderDashboardService.onSecondCardDataChanged.subscribe(
            (value:SecondCardAndChartData[])=>{
                if(value.length>0){
                    this.secondCardData = value;
                    this.onChangeSecondCardData();    
                }
            }
        )

        this.onFourthCardDataChanged  = this.orderDashboardService.onFourthCardDataChanged.subscribe(
            (value:FourthCardData[])=>{
                if(value.length>0){
                    this.fourthCardData = value;
                    this.onChangeFourthCardData();
                }
            }
        );

        this.onChartDataChanged = this.orderDashboardService.onChartDataChanged.subscribe(
            (value:SecondCardAndChartData[])=>{
                if(value.length>0){
                    this.chartData = value;
                    this.onChangeChartType();
                }
            }
        );

        this.onPieChartChanged = this.orderDashboardService.onPieChartChanged.subscribe(
            (value:TopCategories)=>{
                if(value.topItemValueWiseList != undefined && value.topItemValueWiseList != null ){
                    this.pieChartAllData = value;
                    this.onChangePieChart();
                }
            }
        );

        this.onTopTenOrderChanged = this.orderDashboardService.onTopTenOrderChanged.subscribe(
            (value:OrderList)=>{
                if(value.content != undefined){
                    this.orders = value.content;
                }
            }
        )
    }


    initDays(){
        this.selectedDayForApprovedOutlet = TODAY;
        this.selectedDayForApprovedOutletValue = TODAY;
        this.selectedDayForAverageOrderValue = TODAY;
        this.selectedTypeForStatusValue = APPROVED;
        this.selectedChartType = VALUE;
        this.selectedTimePeriodForChart = THISWEEK;
        this.selectedProductQuantity = VALUE;
        this.selectedProductType = ITEM;
        this.selectedWeekOfProductSale = THISWEEK;
        this.selectedOrderListDay = TODAY;
    }

    onSelect(val:any){

    }

    setValueInChart(name:string,value:number){
        let chartData = new ChartData();
        chartData.name = name;
        chartData.value = value;
        this.pieChartData.push(chartData);
    }


    onOrderListChange(){
        this.orderDashboardService.getTopTenOrderList(this.selectedOrderListDay);
    }

    onChangePieChartWeek(){
        this.orderDashboardService.getTopFiveItems(this.selectedWeekOfProductSale);
    }
    onChangePieChart(){
        this.pieChartData =[];
        if(this.selectedProductType == ITEM){
            if(this.selectedProductQuantity == VALUE){
                this.pieChartAllData.topItemValueWiseList.forEach(
                    value=>{
                        this.setValueInChart(value.name,value.value);
                    }
                );
                this.topFiveSum = this.pieChartAllData.topItemSumValue;
                this.totalSum   = this.pieChartAllData.totalItemSumValue;
            }
            else if(this.selectedProductQuantity == VOLUME){
                this.pieChartAllData.topItemVolumeWiseList.forEach(
                    value=>{
                        this.setValueInChart(value.name,value.volume);
                    }
                );
                this.topFiveSum = this.pieChartAllData.topItemSumVolume;
                this.totalSum   = this.pieChartAllData.totalItemSumVolume;
            }
        }
        else if(this.selectedProductType == CATEGORY){
            if(this.selectedProductQuantity == VALUE){
                this.pieChartAllData.topCategoryValueWiseList.forEach(
                    value=>{
                        this.setValueInChart(value.name,value.value);
                    }
                )
                this.topFiveSum = this.pieChartAllData.topCategorySumValue;
                this.totalSum   = this.pieChartAllData.totalCategorySumValue;
            }
            else if(this.selectedProductQuantity == VOLUME){
                this.pieChartAllData.topCategoryVolumeWiseList.forEach(
                    value=>{
                        this.setValueInChart(value.name,value.volume);
                    }
                )
                this.topFiveSum = this.pieChartAllData.topCategorySumVolume;
                this.totalSum   = this.pieChartAllData.totalCategorySumVolume;
            }
        }
    }

    changeChartDataType(type:string){
        this.isDataInChart=false;
        this.selectedTimePeriodForChart= type;
        this.orderDashboardService.getChartStats(type);
    }

    onChangeFourthCardData(){
        this.fourthCardData.forEach(value=>{
            if(this.selectedDayForAverageOrderValue == TODAY && value.dataDayOrPeriod == TODAY){
                this.approvedOrderValueAverage = value.approvedOrderValueAvg;
                this.totalOrderValueAverage = value.totalOrderValueAvg;
            }
            else if(this.selectedDayForAverageOrderValue == YESTERDAY && value.dataDayOrPeriod == YESTERDAY){
                this.approvedOrderValueAverage = value.approvedOrderValueAvg;
                this.totalOrderValueAverage = value.totalOrderValueAvg;
            }    
        });
    }

    onChangeSecondCardData(){
        this.secondCardData.forEach(value=>{
            if(this.selectedDayForApprovedOutletValue == TODAY && value.dataDayOrPeriod == TODAY){
                this.approvedOrderValue = value.approvedOrderValue;
                this.totalOrderValue    = value.totalOrderValue;
            }
            else if(this.selectedDayForApprovedOutletValue == YESTERDAY && value.dataDayOrPeriod == YESTERDAY){
                this.approvedOrderValue = value.approvedOrderValue;
                this.totalOrderValue    = value.totalOrderValue;
            }
        })
    }

    onChangeChartType(){
        this.barChartData = [];
        if(this.selectedChartType != null && this.selectedChartType != undefined){
            this.chartData.forEach(value=>{
                let chartData = new ChartData();
                chartData.name = DAYS[value.date.getDay()];
                if(this.selectedChartType == VALUE){
                    chartData.value = +value.approvedOrderValue;
                }
                else{
                    chartData.value = +value.approvedOrderVolume;
                }
                this.barChartData.push(chartData);
                this.isDataInChart = true;
            });
        }
        this.isDataInChart=true;
    }

    onChangeThirdCard(){
        this.firstAndThirdCarddata.forEach(value=>{
            if(value.dataDayOrPeriod == TODAY){
                if(this.selectedTypeForStatusValue == APPROVED){
                    this.statusCountToday = value.approvedOrderCount;
                }
                else if( this.selectedTypeForStatusValue == ONHOLD){
                    this.statusCountToday = value.onholdOrderCount;
                }
                else if(this.selectedTypeForStatusValue == REJECTED){
                    this.statusCountToday = value.rejectedOrderCount;
                }
            }
            else if(value.dataDayOrPeriod == YESTERDAY){
                if(this.selectedTypeForStatusValue == APPROVED){
                    this.statusCountYesterDay = value.approvedOrderCount;
                }
                else if( this.selectedTypeForStatusValue == ONHOLD){
                    this.statusCountYesterDay = value.onholdOrderCount;
                }
                else if(this.selectedTypeForStatusValue == REJECTED){
                    this.statusCountYesterDay = value.rejectedOrderCount;
                }
            }
        })
    }
    onChangeFirstCardData(){
        this.firstAndThirdCarddata.forEach(value=>{
            if(this.selectedDayForApprovedOutlet == TODAY && value.dataDayOrPeriod == TODAY){
                this.approvedOutletDataApproved = value.approvedOrderCount;
                this.approvedOutletDataTotal    = value.approvedOrderCount;
            }
            else if(this.selectedDayForApprovedOutlet == YESTERDAY && value.dataDayOrPeriod == YESTERDAY){
                this.approvedOutletDataApproved = value.approvedOrderCount;
                this.approvedOutletDataTotal    = value.approvedOrderCount;
            }
        })
    }
    ngOnDestroy()
    {
        if(this.onFirstAndThirdCardsDataChanged){
            this.onFirstAndThirdCardsDataChanged.unsubscribe();
        }
        
        if(this.onSecondCardDataChanged){
            this.onSecondCardDataChanged.unsubscribe();
        }
        
        if(this.onPieChartChanged){
            this.onPieChartChanged.unsubscribe();
        }
        
        if(this.onFourthCardDataChanged){
            this.onFourthCardDataChanged.unsubscribe();
        }
        
        if(this.onChartDataChanged){
            this.onChartDataChanged.unsubscribe();
        }

        if(this.onTopTenOrderChanged){
            this.onTopTenOrderChanged.unsubscribe();
        }
        
    }
}

