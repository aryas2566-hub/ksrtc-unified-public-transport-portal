import { Component, OnInit } from '@angular/core';
import { FoodService } from 'src/app/core/services/food.service';

@Component({
    selector: 'app-food-menu',
    templateUrl: './food-menu.component.html',
    styleUrls: ['./food-menu.component.css']
})
export class FoodMenuComponent implements OnInit {
    availableFoodItems: any[] = [];
    categorizedFood: { [key: string]: any[] } = {};
    foodCategories: string[] = [];
    loading = true;
    selectedCategory: string = 'All';

    constructor(private foodService: FoodService) { }

    ngOnInit(): void {
        this.fetchFoodItems();
    }

    fetchFoodItems(): void {
        this.foodService.getFoodItems().subscribe({
            next: (items) => {
                this.availableFoodItems = items;
                this.groupFoodByCategory();
                this.loading = false;
            },
            error: (err) => {
                console.error('Failed to load food menu', err);
                this.loading = false;
            }
        });
    }

    groupFoodByCategory(): void {
        this.categorizedFood = {};
        this.availableFoodItems.forEach(item => {
            if (!this.categorizedFood[item.category]) {
                this.categorizedFood[item.category] = [];
            }
            this.categorizedFood[item.category].push(item);
        });
        this.foodCategories = ['All', ...Object.keys(this.categorizedFood)];
    }

    setCategory(category: string): void {
        this.selectedCategory = category;
    }

    get filteredItems(): any[] {
        if (this.selectedCategory === 'All') {
            return this.availableFoodItems;
        }
        return this.categorizedFood[this.selectedCategory] || [];
    }
}
