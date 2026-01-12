export const USERS = [
    { id: '1', name: 'Prithu', avatar: 'https://cdn.pixabay.com/photo/2023/11/08/13/44/mountain-8374921_1280.jpg', isStory: true },
    { id: '2', name: 'Alina', avatar: 'https://cdn.pixabay.com/photo/2018/08/23/22/29/girl-3626901_1280.jpg', isStory: true },
    { id: '3', name: 'Jackson', avatar: 'https://cdn.pixabay.com/photo/2016/11/21/12/42/beard-1845166_1280.jpg', isStory: true },
    { id: '4', name: 'Nature', avatar: 'https://cdn.pixabay.com/photo/2015/12/01/20/28/road-1072821_1280.jpg', isStory: true },
    { id: '5', name: 'Travel', avatar: 'https://cdn.pixabay.com/photo/2018/01/14/23/12/nature-3082832_1280.jpg', isStory: true },
    { id: '6', name: 'Eco', avatar: 'https://cdn.pixabay.com/photo/2016/03/27/21/52/woman-1284353_1280.jpg', isStory: false },
];

export const POSTS = [
    {
        id: '101',
        user: USERS[0],
        image: 'https://cdn.pixabay.com/photo/2017/02/01/22/02/mountain-landscape-2031539_1280.jpg',
        caption: 'The sunrise hits different here. 🌄 #MorningVibes',
        likes: 1240,
        comments: 45,
        time: '2h ago',
    },
    {
        id: '102',
        user: USERS[1],
        image: 'https://cdn.pixabay.com/photo/2016/11/29/04/19/ocean-1867285_1280.jpg',
        caption: 'Find peace in the waves. 🌊 #OceanLife',
        likes: 890,
        comments: 23,
        time: '5h ago',
    },
    {
        id: '103',
        user: USERS[2],
        image: 'https://cdn.pixabay.com/photo/2019/07/28/16/23/sunset-4368945_1280.jpg',
        caption: 'Golden hour at its finest. ✨',
        likes: 342,
        comments: 12,
        time: '1d ago',
    },
];
