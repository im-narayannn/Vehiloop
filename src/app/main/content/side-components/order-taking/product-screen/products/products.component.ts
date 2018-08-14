import { Router } from '@angular/router';
import { IMAGE_END_POINT } from '../../../../../../core/security/global';
import { Component, ElementRef, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { ProductsService } from './products.service';
import { DataSource } from '@angular/cdk/collections';
import { Observable } from 'rxjs/Observable';
import { fuseAnimations } from '../../../../../../core/animations';
import { MatPaginator, MatSort } from '@angular/material';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import 'rxjs/add/operator/startWith';
import 'rxjs/add/observable/merge';
import 'rxjs/add/operator/map';
import 'rxjs/add/operator/debounceTime';
import 'rxjs/add/operator/distinctUntilChanged';
import 'rxjs/add/observable/fromEvent';
import { Subscription } from 'rxjs/Subscription';
import { FuseUtils } from '../../../../../../core/fuseUtils';
import { ProductList, RequestPage, Product } from './products.model';

@Component({
    selector   : 'xyloop-ordertaking-products-component',
    templateUrl: './products.component.html',
    styleUrls  : ['./products.component.scss'],
    animations : fuseAnimations
})
export class ProductsComponent implements OnInit, OnDestroy
{
    dataSource: FilesDataSource | null;

    productPageChanged: Subscription;

    downloadImagePath = IMAGE_END_POINT;

    products:Product[] = [];

    onProductListChanged: Subscription;

    displayedColumns = ['id', 'image', 'name', 'category', 'price', 'quantity', 'active'];
    responsePage: ProductList = new ProductList();

    @ViewChild(MatPaginator) paginator: MatPaginator;
    @ViewChild('filter') filter: ElementRef;
    @ViewChild(MatSort) sort: MatSort;

    constructor(
        private productsService: ProductsService,
        private router: Router
    )
    {
    }

    ngOnInit()
    {
        this.dataSource = new FilesDataSource(this.productsService, this.paginator, this.sort);
        this.productPageChanged = this.productsService.onProductPageChanged.subscribe(
            (response:ProductList) => {
                if(response.content){
                    if(response.content.length>0){
                        // this.dataSource = new FilesDataSource(this.productsService);
                        this.responsePage.totalElements = response.totalElements;
                        this.responsePage.totalPages = response.totalPages;
                        this.responsePage.numberOfElements = response.numberOfElements;
                        this.responsePage.number = response.number;
                        this.responsePage.size = response.size;
                    }
                }
            }
        );
        Observable.fromEvent(this.filter.nativeElement, 'keyup')
                  .debounceTime(600)
                  .distinctUntilChanged()
                  .subscribe(() => {
                      console.log(this.filter.nativeElement.value.trim());
                      let searchParams = this.filter.nativeElement.value.toString().trim();
                      this.productsService.getProducts(null,null,searchParams);  
                  });

        this.onProductListChanged = this.productsService.onProductListChanged.subscribe(
            (result:Product[])=>{
                this.products = result;
            }
        )         
    }

    pageChanged(event: RequestPage){
        this.productsService.getProducts(event.pageSize, event.pageIndex);
    }

    navigateToImageTab(product:Product){
      this.router.navigate(["/xyloop/otak/products/"+product.id],{ queryParams: { image: 'image' }});
        
    }

    ngOnDestroy(){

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
        private productsService: ProductsService,
        private _paginator: MatPaginator,
        private _sort: MatSort
    )
    {
        super();
        this.filteredData = this.productsService.products;
    }

    /** Connect function called by the table to retrieve one stream containing the data to render. */
    connect(): Observable<any[]>
    {
        const displayDataChanges = [
            this.productsService.onProductListChanged,
            this._paginator.page,
            this._filterChange,
            this._sort.sortChange
        ];

        return Observable.merge(...displayDataChanges).map(() => {
            let data = this.productsService.productList.slice();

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
                // case 'name':
                //     [propertyA, propertyB] = [a.name, b.name];
                //     break;
                // case 'categories':
                //     [propertyA, propertyB] = [a.categories[0], b.categories[0]];
                //     break;
                // case 'price':
                //     [propertyA, propertyB] = [a.priceTaxIncl, b.priceTaxIncl];
                //     break;
                // case 'quantity':
                //     [propertyA, propertyB] = [a.quantity, b.quantity];
                //     break;
                // case 'active':
                //     [propertyA, propertyB] = [a.active, b.active];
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
