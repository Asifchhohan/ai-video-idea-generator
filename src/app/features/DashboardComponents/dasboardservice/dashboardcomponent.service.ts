import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { TrendingResponse } from '../models/get-latest-videos';
import { TopChannel } from '../models/top-channel';
import { YouTubeContentRequest, YouTubeContentResponse } from '../models/generate-content';

@Injectable({
  providedIn: 'root'
})
export class DashboardcomponentService {
 private contentSubject = new BehaviorSubject<YouTubeContentResponse | null>(null);
  content$ = this.contentSubject.asObservable();


  private getChannelInfoApiUrl = 'http://localhost:8002/api/Youtube/GetChannelInfo';
  private getLatestVideoApiUrl ='http://localhost:8002/api/Youtube/GetChannelVideos';
  private generateContentApiUrl = 'http://localhost:8002/api/YouTubeContent/generate';
  private generateThumbnailApiUrl = 'http://localhost:8002/api/Thumbnail';
  constructor(private http: HttpClient) { }




  getChannelInfo(data: any) {
    return this.http.post(this.getChannelInfoApiUrl, data);
  }

  getLatestVideos(data: any): Observable<TrendingResponse> {
    return this.http.post<TrendingResponse>(this.getLatestVideoApiUrl,data);
  }


    generateContent(request: YouTubeContentRequest): Observable<YouTubeContentResponse> {
    return this.http.post<YouTubeContentResponse>(this.generateContentApiUrl, request);
  }

   generateThumbnail(prompt: string): Observable<string> {
    const params = new HttpParams().set('prompt', prompt);
    return this.http.get(`${this.generateThumbnailApiUrl}/generate`, {
      params,
      responseType: 'text'  // use 'blob' if it returns an image blob
    });
  }
    // Set the response to share with other components
  setContent(content: YouTubeContentResponse) {
    this.contentSubject.next(content);
  }
}
